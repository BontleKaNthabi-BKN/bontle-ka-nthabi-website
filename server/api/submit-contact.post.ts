// API route for submitting contact form

import { readMultipartFormData } from 'h3';
import { logger } from '../utils/logger';
import { sendFormNotification, sendConfirmationEmail } from '../utils/email-service';
import { validateContact } from '../utils/form-validator';
import { verifyRecaptcha } from '../utils/recaptcha';
import type { SubmitResponse } from '~/app/types/form-types';

interface ContactRequestBody {
  fullName: string;
  email: string;
  subject: string;
  phone?: string;
  message: string;
  recaptchaToken?: string;
  /** Honeypot — real visitors never fill this in. */
  website?: string;
}

export default defineEventHandler(async (event) => {
  try {
    let formData: ContactRequestBody;
    let fileBuffer: Buffer | null = null;
    let fileName: string | null = null;

    // Check if the request is multipart/form-data (for file uploads)
    const contentType = event.node.req.headers['content-type'] || '';

    if (contentType.toLowerCase().includes('multipart/form-data')) {
      // Handle multipart form data with file upload
      const parts = await readMultipartFormData(event);

      const formFields: Record<string, any> = {};

      for (const part of parts) {
        if (part.name && part.data) {
          // Check if this is a file by looking at the presence of a filename
          if (part.type === 'file' || part.filename) {
            // Handle file attachment
            fileBuffer = Buffer.from(part.data);
            fileName = part.filename || 'attachment';
          } else {
            // Handle regular form fields
            formFields[part.name] = part.data.toString();
          }
        }
      }

      // Convert form fields to the expected format
      formData = {
        fullName: formFields.fullName,
        email: formFields.email,
        subject: formFields.subject,
        phone: formFields.phone || undefined,
        message: formFields.message,
        website: formFields.website
      };

    } else {
      // Handle regular JSON request (no file upload)
      const body = await readBody(event) as ContactRequestBody;
      formData = body;
    }

    // Get client IP for duplicate checking and email rate limiting
    const clientIP = getRequestIP(event) || 'unknown';

    // Honeypot: silently accept but drop obvious bots.
    if (formData?.website) {
      logger.info('Contact honeypot triggered; dropping submission', { ip: clientIP });
      return { success: true, message: 'Contact message submitted successfully' } satisfies SubmitResponse;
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
    const validationErrors = validateContact(formData);
    if (validationErrors.length > 0) {
      logger.warn('Contact form validation failed', {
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

    // Check for duplicate submission
    const { isDuplicateSubmission, recordSubmission } = await import('../utils/duplicate-checker');
    const isDuplicate = await isDuplicateSubmission(formData.email, clientIP);
    if (isDuplicate) {
      logger.warn('Duplicate contact submission detected', {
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
    const submissionId = `contact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Record the submission to prevent duplicates
    await recordSubmission(submissionId, formData.email, clientIP);

    // Resolve the admin recipient the notification goes to.
    const config = useRuntimeConfig();
    const adminEmail = config.adminEmail || process.env.ADMIN_EMAIL || process.env.DEFAULT_EMAIL_TO || 'admin@bknbeautyacademy.co.za';

    // Send notification email with attachment if present. The transport layer
    // (./email) picks the provider, enforces anti-spam limits, and in development
    // simulates a successful send when no provider is configured.
    let emailResult = { success: false, emailSent: false };
    try {
      const attachments = fileBuffer ? [{ buffer: fileBuffer, name: fileName || 'attachment' }] : undefined;

      const formDataWithEmail = {
        ...formData,
        submissionId,
        enquiryType: formData.subject || 'General',
        attachment: fileName || 'None'
      };

      emailResult = await sendFormNotification(
        adminEmail,
        formDataWithEmail,
        'contact',
        attachments,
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

    // Send confirmation email to the user (best effort — never blocks success).
    try {
      await sendConfirmationEmail(formData.email, submissionId, 'enquiry', formData.fullName, clientIP);
    } catch (error: any) {
      logger.error('Failed to send confirmation email', {
        error: error.message,
        submissionId,
        email: formData.email
      });
    }

    // Determine overall success based on email results
    const overallSuccess = emailResult.success;

    // Log the submission
    logger.info('Contact form submitted successfully', {
      submissionId,
      email: formData.email,
      subject: formData.subject,
      emailSent: emailResult.success,
      hasAttachment: !!fileBuffer
    });

    // Return success response
    return {
      success: overallSuccess,
      submissionId,
      message: 'Contact message submitted successfully',
      verificationRequired: true
    } satisfies SubmitResponse;
  } catch (error: any) {
    logger.error('Error processing contact form submission', {
      error: error.message,
      stack: error.stack
    });

    return {
      success: false,
      message: 'An error occurred while processing your contact message'
    } satisfies SubmitResponse;
  }
});
