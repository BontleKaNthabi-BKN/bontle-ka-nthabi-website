// Email service for the beauty academy website.
//
// Templating, applicant confirmation emails and file attachments live here; the
// actual transport (provider selection, Resend-first/Gmail-SMTP fallback, REST
// providers, anti-spam and development simulation) is delegated to ./email — the
// same sending layer used by the sibling Zero11 site.

import type { FormSubmissionResult } from '../../app/types/api-types';
import { sendEmail, type EmailAttachment } from './email';
import { logger } from './logger';

interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

/** A form-notification attachment as the API routes supply it. */
export interface FormAttachment {
  buffer: Buffer;
  name: string;
}

/** Guess a MIME type from a filename so REST providers label attachments correctly. */
function mimeTypeFor(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() || '';
  switch (ext) {
    case 'pdf': return 'application/pdf';
    case 'jpg':
    case 'jpeg': return 'image/jpeg';
    case 'png': return 'image/png';
    case 'doc': return 'application/msword';
    case 'docx': return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    default: return 'application/octet-stream';
  }
}

function toEmailAttachments(attachments?: FormAttachment[]): EmailAttachment[] | undefined {
  if (!attachments || attachments.length === 0) return undefined;
  return attachments.map(a => ({ buffer: a.buffer, name: a.name, type: mimeTypeFor(a.name) }));
}

/**
 * Compose the "From" header. DEFAULT_EMAIL_FROM (Zero11-style) wins; otherwise the
 * project's EMAIL_FROM_EMAIL/EMAIL_FROM_NAME pair is used. A value that already
 * contains "<...>" is passed through unchanged.
 */
function resolveFrom(): string | undefined {
  const configured = process.env.DEFAULT_EMAIL_FROM || process.env.EMAIL_FROM_EMAIL;
  if (!configured) return undefined;
  if (configured.includes('<')) return configured;
  const name = process.env.EMAIL_FROM_NAME || 'BKN Beauty Academy';
  return `${name} <${configured}>`;
}

/**
 * Sends a form submission notification via email.
 * @param recipientEmail Admin address the notification goes to
 * @param formData Form data to include in the email
 * @param formType Type of form ('application', 'contact', or 'enquiry')
 * @param attachments Optional file attachments (student application documents)
 * @param spamIdentifier Optional per-sender key for rate limiting (client IP)
 */
export async function sendFormNotification(
  recipientEmail: string,
  formData: any,
  formType: 'application' | 'contact' | 'enquiry',
  attachments?: FormAttachment[],
  spamIdentifier?: string
): Promise<FormSubmissionResult> {
  try {
    const template = await createEmailTemplate(formData, formType);

    const result = await sendEmail({
      to: recipientEmail,
      subject: template.subject,
      html: template.html,
      text: template.text,
      from: resolveFrom(),
      attachments: toEmailAttachments(attachments),
      spamIdentifier,
    });

    if (!result.success) {
      logger.error(`Failed to send email to ${recipientEmail}`, { formType });
      return { success: false, submissionId: '', emailSent: false, driveStored: false, errors: ['Email sending failed'] };
    }

    logger.info(`Email sent successfully to ${recipientEmail}`, {
      messageId: result.messageId,
      formType,
      recipient: recipientEmail,
      attachmentsCount: attachments?.length || 0
    });

    return { success: true, submissionId: '', emailSent: true, driveStored: false };
  } catch (error: any) {
    logger.error(`Failed to send email to ${recipientEmail}`, {
      error: error.message,
      formType,
      recipient: recipientEmail
    });

    return {
      success: false,
      submissionId: '',
      emailSent: false,
      driveStored: false,
      errors: [`Email sending failed: ${error.message}`]
    };
  }
}

/**
 * Loads an email template from file and fills in the data
 * @param templateName Name of the template file (without extension)
 * @param data Data to fill into the template
 * @returns Filled template content
 */
/**
 * Read a bundled email template from Nitro server assets.
 *
 * The templates live in server/templates and are registered as a Nitro server
 * asset ("assets:templates") in nuxt.config. In development they are read from
 * disk; in production (Netlify/serverless) they are bundled into the server
 * output. This replaces reading from a process.cwd()-relative path, which does
 * not resolve inside the deployed function and made every email fall back to a
 * raw "Form data: {...}" dump.
 */
async function readTemplateAsset(fileName: string): Promise<string | null> {
  try {
    const content = await useStorage('assets:templates').getItem(fileName);
    if (content == null) return null;
    return typeof content === 'string' ? content : String(content);
  } catch (error) {
    logger.error(`Failed to read template asset: ${fileName}`, { error });
    return null;
  }
}

async function loadTemplate(templateName: string, data: Record<string, any>): Promise<{ html: string; text: string }> {
  const rawHtml = await readTemplateAsset(`${templateName}-html-template.html`);
  const rawText = await readTemplateAsset(`${templateName}-text-template.txt`);

  let htmlContent: string;
  if (rawHtml) {
    htmlContent = replacePlaceholders(rawHtml, data);
  } else {
    logger.error(`Failed to load HTML template: ${templateName}`);
    htmlContent = `<p>Form data: ${JSON.stringify(data)}</p>`;
  }

  let textContent: string;
  if (rawText) {
    textContent = replacePlaceholders(rawText, data);
  } else {
    logger.error(`Failed to load text template: ${templateName}`);
    textContent = `Form data: ${JSON.stringify(data)}`;
  }

  return { html: htmlContent, text: textContent };
}

/**
 * Replaces placeholders in a template with actual values
 * @param template Template string with placeholders like {{placeholder}}
 * @param data Object with key-value pairs to replace placeholders
 * @returns Template with placeholders replaced
 */
function replacePlaceholders(template: string, data: Record<string, any>): string {
  let result = template;
  for (const [key, value] of Object.entries(data)) {
    const placeholder = `{{${key}}}`;
    result = result.replace(new RegExp(placeholder, 'g'), value || 'Not provided');
  }
  return result;
}

/**
 * Creates an email template based on form data and type
 * @param formData The form data to include in the email
 * @param formType Type of form ('application', 'contact', or 'enquiry')
 * @returns Email template with subject, HTML, and text content
 */
async function createEmailTemplate(formData: any, formType: 'application' | 'contact' | 'enquiry'): Promise<EmailTemplate> {
  let subject = '';
  let templateName = '';

  if (formType === 'application') {
    // Student application form
    subject = 'New Student Application Received';
    templateName = 'application';
  } else if (formType === 'contact') {
    // Contact form
    subject = 'New Contact Enquiry Received';
    templateName = 'contact';
  } else {
    // Enquiry form
    subject = 'New Course Enquiry Received';
    templateName = 'enquiry';
  }

  // Load and fill the appropriate template
  const { html, text } = await loadTemplate(templateName, {
    ...formData,
    submissionDate: new Date().toISOString()
  });

  return { subject, html, text };
}

/**
 * Sends a confirmation email to the form submitter.
 * @param recipientEmail Email address of the form submitter
 * @param submissionId Unique ID of the submission
 * @param formType Type of form ('application', 'enquiry' or 'contact')
 * @param fullName Optional full name of the recipient
 * @param spamIdentifier Optional per-sender key for rate limiting (client IP)
 * @returns Promise<boolean> indicating success or failure
 */
export async function sendConfirmationEmail(
  recipientEmail: string,
  submissionId: string,
  formType: 'application' | 'enquiry' | 'contact',
  fullName?: string,
  spamIdentifier?: string
): Promise<boolean> {
  // Human-readable label shown in the confirmation subject and body.
  const formLabel = formType === 'application' ? 'Application' : formType === 'contact' ? 'Message' : 'Enquiry';
  try {
    // Load and fill the confirmation template
    const { html, text } = await loadTemplate('confirmation', {
      formType: formLabel,
      submissionId,
      submissionDate: new Date().toISOString(),
      fullName: fullName || 'Valued Customer'
    });

    const subject = `Your ${formLabel} Has Been Received`;

    const result = await sendEmail({
      to: recipientEmail,
      subject,
      html,
      text,
      from: resolveFrom(),
      spamIdentifier,
    });

    if (!result.success) {
      logger.error(`Failed to send confirmation email to ${recipientEmail}`, { submissionId, formType });
      return false;
    }

    logger.info(`Confirmation email sent to ${recipientEmail}`, {
      messageId: result.messageId,
      submissionId,
      formType
    });

    return true;
  } catch (error: any) {
    logger.error(`Failed to send confirmation email to ${recipientEmail}`, {
      error: error.message,
      submissionId,
      formType
    });

    return false;
  }
}
