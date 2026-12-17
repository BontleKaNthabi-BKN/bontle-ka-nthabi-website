// API route for submitting enquiries

import { validateEnquiry } from '../utils/form-validator';
import { isDuplicateSubmission, recordSubmission, removeSubmission } from '../utils/duplicate-checker';
import { logger } from '../utils/logger';
import { verifyRecaptcha } from '../utils/recaptcha';
import { sendFormNotification, sendConfirmationEmail } from '../utils/email-service';
import type { SubmitEnquiryRequest, SubmitResponse } from '~/app/types/form-types';

export default defineEventHandler(async (event) => {
  try {
    // Get request body
    const body = await readBody(event) as SubmitEnquiryRequest & { website?: string };

    // Get client IP for duplicate checking and email rate limiting
    const clientIP = getRequestIP(event) || 'unknown';

    // Honeypot: silently accept but drop obvious bots.
    if (body?.website) {
      logger.info('Enquiry honeypot triggered; dropping submission', { ip: clientIP });
      return { success: true, message: 'Enquiry submitted successfully' } satisfies SubmitResponse;
    }

    // Validate request body
    if (!body) {
      return {
        success: false,
        message: 'Request body is required',
        errors: [{ field: 'body', message: 'Request body is required' }]
      } satisfies SubmitResponse;
    }

    // Verify reCAPTCHA token
    if (!body.recaptchaToken) {
      logger.warn('reCAPTCHA token is missing', {
        email: body.email
      });

      // In development or if reCAPTCHA is not properly configured, we'll allow the submission
      const config = useRuntimeConfig();
      if (!config.public.recaptchaSiteKey || process.env.NODE_ENV !== 'production') {
        logger.info('Allowing submission without reCAPTCHA in development mode', {
          email: body.email
        });
      } else {
        return {
          success: false,
          message: 'reCAPTCHA verification required',
          errors: [{ field: 'recaptcha', message: 'reCAPTCHA verification required' }]
        } satisfies SubmitResponse;
      }
    } else {
      try {
        const isRecaptchaValid = await verifyRecaptcha(body.recaptchaToken);
        if (!isRecaptchaValid) {
          logger.warn('reCAPTCHA verification failed', {
            email: body.email
          });

          return {
            success: false,
            message: 'reCAPTCHA verification failed',
            errors: [{ field: 'recaptcha', message: 'reCAPTCHA verification failed' }]
          } satisfies SubmitResponse;
        }
      } catch (error: any) {
        logger.error('Error during reCAPTCHA verification', {
          email: body.email,
          error: error.message
        });

        return {
          success: false,
          message: 'reCAPTCHA verification error',
          errors: [{ field: 'recaptcha', message: 'reCAPTCHA verification error' }]
        } satisfies SubmitResponse;
      }
    }

    // Validate form data
    const validationErrors = validateEnquiry(body);
    if (validationErrors.length > 0) {
      logger.warn('Enquiry validation failed', {
        errors: validationErrors,
        email: body.email
      });

      return {
        success: false,
        message: 'Validation failed',
        errors: validationErrors.map(error => ({
          field: 'validation',
          message: error
        }))
      } satisfies SubmitResponse;
    }

    // Check for duplicate submission. Keyed on the enquiry content so a visitor
    // can still send a different, genuine enquiry straight away.
    const dupeContent = `${body.enquiryType || ''}|${body.message || ''}`;
    const isDuplicate = await isDuplicateSubmission(body.email, clientIP, dupeContent);
    if (isDuplicate) {
      logger.warn('Duplicate enquiry submission detected', {
        email: body.email,
        ip: clientIP
      });

      return {
        success: false,
        message: 'Duplicate submission detected. Please wait before submitting again.',
        errors: [{ field: 'duplicate', message: 'Duplicate submission detected' }]
      } satisfies SubmitResponse;
    }

    // Generate a unique submission ID
    const submissionId = `enq_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Record the submission to prevent an immediate re-post. Rolled back below if
    // the notification cannot be delivered, so the visitor can try again.
    await recordSubmission(body.email, clientIP, dupeContent);

    // Resolve the admin recipient the notification goes to.
    const config = useRuntimeConfig();
    const adminEmail = config.adminEmail || process.env.ADMIN_EMAIL || process.env.DEFAULT_EMAIL_TO || 'admin@bknbeautyacademy.co.za';

    // Send notification email. The transport layer (./email) picks the provider,
    // enforces anti-spam limits, and in development simulates a successful send
    // when no provider is configured.
    let emailResult = { success: false, emailSent: false };
    try {
      const formDataWithEmail = { ...body, submissionId };
      emailResult = await sendFormNotification(adminEmail, formDataWithEmail, 'enquiry', undefined, clientIP);
    } catch (error: any) {
      logger.error('Failed to send notification email', {
        error: error.message,
        submissionId,
        email: body.email
      });
      emailResult = { success: false, emailSent: false };
    }

    // Send confirmation email to the user (best effort — never blocks success).
    try {
      await sendConfirmationEmail(body.email, submissionId, 'enquiry', body.fullName, clientIP);
    } catch (error: any) {
      logger.error('Failed to send confirmation email', {
        error: error.message,
        submissionId,
        email: body.email
      });
    }

    // Determine overall success based on email results
    const overallSuccess = emailResult.success;

    // If delivery failed, roll back the duplicate record so the visitor can retry
    // (otherwise a failed send would lock them out with a "duplicate" error).
    if (!overallSuccess) {
      await removeSubmission(body.email, clientIP, dupeContent);
    }

    // Log the submission
    logger.info('Enquiry submitted successfully', {
      submissionId,
      email: body.email,
      enquiryType: body.enquiryType,
      emailSent: emailResult.success
    });

    // If the enquiry could not be delivered, tell the visitor plainly instead of
    // reporting success text with success:false (which the form would otherwise
    // show verbatim as the error).
    if (!overallSuccess) {
      return {
        success: false,
        message: 'We could not send your enquiry right now. Please try again shortly, or email us directly.',
        errors: [{ field: 'email', message: 'Your enquiry could not be delivered. Please try again later.' }]
      } satisfies SubmitResponse;
    }

    // Return success response
    return {
      success: true,
      submissionId,
      message: 'Enquiry submitted successfully',
      verificationRequired: true
    } satisfies SubmitResponse;
  } catch (error: any) {
    logger.error('Error processing enquiry submission', {
      error: error.message,
      stack: error.stack
    });

    return {
      success: false,
      message: 'An error occurred while processing your enquiry'
    } satisfies SubmitResponse;
  }
});
