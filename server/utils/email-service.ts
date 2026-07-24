// Email service for the beauty academy website

import { promises as fsPromises } from 'fs';
import { resolve } from 'path';
import type { EmailConfig, FormSubmissionResult } from '../../app/types/api-types';
import { logger } from './logger';

interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

interface MailerSendAttachment {
  content: string;
  filename: string;
  disposition: 'attachment';
}

interface MailerSendPayload {
  from: { email: string; name: string };
  to: { email: string }[];
  subject: string;
  text: string;
  html: string;
  attachments?: MailerSendAttachment[];
}

interface MailerSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

const MAILERSEND_API_URL = 'https://api.mailersend.com/v1/email';

/**
 * Sends a single email via the MailerSend HTTP API.
 * @param config MailerSend configuration (API key, sender identity)
 * @param to Recipient email address
 * @param subject Email subject
 * @param html HTML body
 * @param text Plain text body
 * @param attachments Optional file attachments
 * @returns Promise<MailerSendResult> indicating success or failure
 */
async function sendViaMailerSend(
  config: EmailConfig,
  to: string,
  subject: string,
  html: string,
  text: string,
  attachments?: { buffer: Buffer; name: string }[]
): Promise<MailerSendResult> {
  const payload: MailerSendPayload = {
    from: { email: config.fromEmail, name: config.fromName },
    to: [{ email: to }],
    subject,
    text,
    html
  };

  if (attachments && attachments.length > 0) {
    payload.attachments = attachments.map(attachment => ({
      content: attachment.buffer.toString('base64'),
      filename: attachment.name,
      disposition: 'attachment'
    }));
  }

  try {
    const response = await $fetch.raw(MAILERSEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: payload
    });

    return {
      success: true,
      messageId: response.headers.get('x-message-id') || undefined
    };
  } catch (error: any) {
    const status = error?.response?.status ?? error?.status;
    const details = error?.data?.errors ? JSON.stringify(error.data.errors) : undefined;
    const baseMessage = error?.data?.message || error?.message || 'Unknown MailerSend error';
    const message = [status ? `HTTP ${status}` : null, baseMessage, details].filter(Boolean).join(' - ');
    return { success: false, error: message };
  }
}

/**
 * Sends a form submission notification via email
 * @param config Email configuration
 * @param recipientEmail Email address of the recipient
 * @param formData Form data to include in the email
 * @param formType Type of form ('application', 'contact', or 'enquiry')
 * @param attachments Optional array of file attachments
 * @returns Promise<FormSubmissionResult> indicating success or failure
 */
export async function sendFormNotification(
  config: EmailConfig,
  recipientEmail: string,
  formData: any,
  formType: 'application' | 'contact' | 'enquiry',
  attachments?: { buffer: Buffer; name: string }[]
): Promise<FormSubmissionResult> {
  try {
    const template = await createEmailTemplate(formData, formType);

    const result = await sendViaMailerSend(
      config,
      recipientEmail,
      template.subject,
      template.html,
      template.text,
      attachments
    );

    if (!result.success) {
      logger.error(`Failed to send email to ${recipientEmail}`, {
        error: result.error,
        formType
      });

      return {
        success: false,
        submissionId: '', // Will be set by caller
        emailSent: false,
        driveStored: false,
        errors: [`Email sending failed: ${result.error}`]
      };
    }

    logger.info(`Email sent successfully to ${recipientEmail}`, {
      messageId: result.messageId,
      formType,
      recipient: recipientEmail,
      attachmentsCount: attachments?.length || 0
    });

    return {
      success: true,
      submissionId: '', // Will be set by caller
      emailSent: true,
      driveStored: false // This will be updated by caller
    };
  } catch (error: any) {
    logger.error(`Failed to send email to ${recipientEmail}`, {
      error: error.message,
      formType,
      recipient: recipientEmail
    });

    return {
      success: false,
      submissionId: '', // Will be set by caller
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
async function loadTemplate(templateName: string, data: Record<string, any>): Promise<{ html: string; text: string }> {
  // Define template paths
  const htmlTemplatePath = resolve(process.cwd(), 'server/templates', `${templateName}-html-template.html`);
  const textTemplatePath = resolve(process.cwd(), 'server/templates', `${templateName}-text-template.txt`);

  let htmlContent = '';
  let textContent = '';

  try {
    // Load HTML template
    htmlContent = await fsPromises.readFile(htmlTemplatePath, 'utf8');
    // Replace placeholders in HTML template
    htmlContent = replacePlaceholders(htmlContent, data);
  } catch (error) {
    logger.error(`Failed to load HTML template: ${templateName}`, { error });
    // Fallback to simple HTML
    htmlContent = `<p>Form data: ${JSON.stringify(data)}</p>`;
  }

  try {
    // Load text template
    textContent = await fsPromises.readFile(textTemplatePath, 'utf8');
    // Replace placeholders in text template
    textContent = replacePlaceholders(textContent, data);
  } catch (error) {
    logger.error(`Failed to load text template: ${templateName}`, { error });
    // Fallback to simple text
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
 * Sends a confirmation email to the form submitter
 * @param config Email configuration
 * @param recipientEmail Email address of the form submitter
 * @param submissionId Unique ID of the submission
 * @param formType Type of form ('application' or 'enquiry')
 * @param fullName Optional full name of the recipient
 * @returns Promise<boolean> indicating success or failure
 */
export async function sendConfirmationEmail(
  config: EmailConfig,
  recipientEmail: string,
  submissionId: string,
  formType: 'application' | 'enquiry',
  fullName?: string
): Promise<boolean> {
  try {
    // Load and fill the confirmation template
    const { html, text } = await loadTemplate('confirmation', {
      formType: formType === 'application' ? 'Application' : 'Enquiry',
      submissionId,
      submissionDate: new Date().toISOString(),
      fullName: fullName || 'Valued Customer'
    });

    const subject = `Your ${formType === 'application' ? 'Application' : 'Enquiry'} Has Been Received`;

    const result = await sendViaMailerSend(config, recipientEmail, subject, html, text);

    if (!result.success) {
      logger.error(`Failed to send confirmation email to ${recipientEmail}`, {
        error: result.error,
        submissionId,
        formType
      });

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