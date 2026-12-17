// API route for submitting student applications

import { readMultipartFormData } from 'h3';
import { validateStudentApplication } from '../utils/form-validator';
import { isDuplicateSubmission, recordSubmission, removeSubmission } from '../utils/duplicate-checker';
import { logger } from '../utils/logger';
import { verifyRecaptcha } from '../utils/recaptcha';
import { sendFormNotification, sendConfirmationEmail } from '../utils/email-service';
import type { SubmitApplicationRequest, SubmitResponse } from '~/app/types/form-types';

interface ApplicationWithFiles extends SubmitApplicationRequest {
  recaptchaToken?: string;
  dateOfBirth?: string;
  /** Honeypot — real visitors never fill this in. */
  website?: string;
}

export default defineEventHandler(async (event) => {
  try {
    let formData: ApplicationWithFiles;
    const files: { buffer: Buffer; name: string }[] = [];

    // Check if the request is multipart/form-data (for file uploads)
    const contentType = event.node.req.headers['content-type'] || '';

    if (contentType.toLowerCase().includes('multipart/form-data')) {
      // Handle multipart form data with file uploads
      const parts = await readMultipartFormData(event);

      const formFields: Record<string, any> = {};

      for (const part of parts) {
        if (part.name && part.data) {
          // Check if this is a file
          if (part.type === 'file' || part.filename) {
            // Handle file attachment
            files.push({
              buffer: Buffer.from(part.data),
              name: part.filename || 'attachment'
            });
          } else {
            // Handle regular form fields
            formFields[part.name] = part.data.toString();
          }
        }
      }

      // Convert form fields to the expected format
      formData = {
        firstName: formFields.firstName,
        lastName: formFields.lastName,
        email: formFields.email,
        phone: formFields.phone || '',
        dateOfBirth: formFields.dateOfBirth || '',
        address: formFields.address || '',
        courseSelection: formFields.courseSelection,
        supportingDocuments: [],
        recaptchaToken: formFields.recaptchaToken,
        website: formFields.website
      };

    } else {
      // Handle regular JSON request (no file upload)
      const body = await readBody(event) as ApplicationWithFiles;
      formData = body;
    }

    // Get client IP for duplicate checking and email rate limiting
    const clientIP = getRequestIP(event) || 'unknown';

    // Honeypot: silently accept but drop obvious bots.
    if (formData?.website) {
      logger.info('Application honeypot triggered; dropping submission', { ip: clientIP });
      return { success: true, message: 'Application submitted successfully' } satisfies SubmitResponse;
    }

    // Validate request body
    if (!formData) {
      return {
        success: false,
        message: 'Request body is required',
        errors: [{ field: 'body', message: 'Request body is required' }]
      } satisfies SubmitResponse;
    }

    // Verify reCAPTCHA token
    if (!formData.recaptchaToken) {
      logger.warn('reCAPTCHA token is missing', {
        email: formData.email
      });

      // In development or if reCAPTCHA is not properly configured, we'll allow the submission
      const config = useRuntimeConfig();
      if (!config.public.recaptchaSiteKey || process.env.NODE_ENV !== 'production') {
        logger.info('Allowing submission without reCAPTCHA in development mode', {
          email: formData.email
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
        const isRecaptchaValid = await verifyRecaptcha(formData.recaptchaToken);
        if (!isRecaptchaValid) {
          logger.warn('reCAPTCHA verification failed', {
            email: formData.email
          });

          return {
            success: false,
            message: 'reCAPTCHA verification failed',
            errors: [{ field: 'recaptcha', message: 'reCAPTCHA verification failed' }]
          } satisfies SubmitResponse;
        }
      } catch (error: any) {
        logger.error('Error during reCAPTCHA verification', {
          email: formData.email,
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
    const validationErrors = validateStudentApplication(formData);
    if (validationErrors.length > 0) {
      logger.warn('Application validation failed', {
        errors: validationErrors,
        email: formData.email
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

    // Check for duplicate submission. Keyed on the chosen course and applicant
    // name so a corrected re-application with real changes is not blocked.
    const dupeContent = `${formData.courseSelection || ''}|${formData.firstName || ''}|${formData.lastName || ''}`;
    const isDuplicate = await isDuplicateSubmission(formData.email, clientIP, dupeContent);
    if (isDuplicate) {
      logger.warn('Duplicate application submission detected', {
        email: formData.email,
        ip: clientIP
      });

      return {
        success: false,
        message: 'Duplicate submission detected. Please wait before submitting again.',
        errors: [{ field: 'duplicate', message: 'Duplicate submission detected' }]
      } satisfies SubmitResponse;
    }

    // Generate a unique submission ID
    const submissionId = `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Record the submission to prevent an immediate re-post. Rolled back below if
    // the notification cannot be delivered, so the applicant can try again.
    await recordSubmission(formData.email, clientIP, dupeContent);

    // Resolve the admin recipient the notification goes to.
    const config = useRuntimeConfig();
    const adminEmail = config.adminEmail || process.env.ADMIN_EMAIL || process.env.DEFAULT_EMAIL_TO || 'admin@bknbeautyacademy.co.za';

    // Send notification email with the applicant's uploaded documents attached.
    // The transport layer (./email) picks the provider, enforces anti-spam limits,
    // and in development simulates a successful send when none is configured.
    let emailResult = { success: false, emailSent: false };
    try {
      const formDataWithFiles = {
        ...formData,
        submissionId,
        attachments: files.map(f => f.name).join(', ') || 'None',
        attachmentCount: files.length
      };

      emailResult = await sendFormNotification(
        adminEmail,
        formDataWithFiles,
        'application',
        files, // actual file buffers for email attachment
        clientIP
      );
    } catch (error: any) {
      logger.error('Failed to send notification email', {
        error: error.message,
        submissionId,
        email: formData.email
      });
      emailResult = { success: false, emailSent: false };
    }

    // Send confirmation email to the applicant (best effort — never blocks success).
    try {
      const fullName = `${formData.firstName} ${formData.lastName}`;
      await sendConfirmationEmail(formData.email, submissionId, 'application', fullName, clientIP);
    } catch (error: any) {
      logger.error('Failed to send confirmation email', {
        error: error.message,
        submissionId,
        email: formData.email
      });
    }

    // Determine overall success based on email results
    const overallSuccess = emailResult.success;

    // If delivery failed, roll back the duplicate record so the applicant can retry
    // (otherwise a failed send would lock them out with a "duplicate" error).
    if (!overallSuccess) {
      await removeSubmission(formData.email, clientIP, dupeContent);
    }

    // Log the submission
    logger.info('Application submitted successfully', {
      submissionId,
      email: formData.email,
      courseSelection: formData.courseSelection,
      filesCount: files.length,
      emailSent: emailResult.success
    });

    // If the application could not be delivered, tell the applicant plainly instead
    // of reporting success text with success:false (which the form would otherwise
    // show verbatim as the error).
    if (!overallSuccess) {
      return {
        success: false,
        message: 'We could not submit your application right now. Please try again shortly, or email us directly.',
        errors: [{ field: 'email', message: 'Your application could not be delivered. Please try again later.' }]
      } satisfies SubmitResponse;
    }

    // Return success response
    return {
      success: true,
      submissionId,
      message: 'Application submitted successfully',
      verificationRequired: true
    } satisfies SubmitResponse;
  } catch (error: any) {
    logger.error('Error processing application submission', {
      error: error.message,
      stack: error.stack
    });

    return {
      success: false,
      message: 'An error occurred while processing your application'
    } satisfies SubmitResponse;
  }
});
