// Email service for the beauty academy website

import { promises as fsPromises } from 'fs';
import { resolve } from 'path';
import type { EmailConfig, FormSubmissionResult } from '../../app/types/api-types';
import type { EmailMessage, EmailSendResult } from './email-providers/types';
import { sendViaMailerSend } from './email-providers/mailersend';
import { sendViaMailgun } from './email-providers/mailgun';
import { sendViaSendGrid } from './email-providers/sendgrid';
import { sendViaSes } from './email-providers/ses';
import { logger } from './logger';

interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

const KNOWN_PROVIDERS = ['mailersend', 'mailgun', 'sendgrid', 'ses'] as const;

/**
 * Validates a raw provider string, falling back to MailerSend (with a warning) if unrecognized.
 * @param rawProvider The raw EMAIL_PROVIDER config value
 * @returns A validated provider name
 */
export function resolveEmailProvider(rawProvider: string): EmailConfig['provider'] {
  if ((KNOWN_PROVIDERS as readonly string[]).includes(rawProvider)) {
    return rawProvider as EmailConfig['provider'];
  }
  logger.warn(`Unrecognized EMAIL_PROVIDER "${rawProvider}", falling back to mailersend`, { rawProvider });
  return 'mailersend';
}

/**
 * Checks whether the configured provider has the credentials it needs to send.
 * @param config Email configuration
 * @returns True if the active provider's required fields are present
 */
export function hasEmailCredentials(config: EmailConfig): boolean {
  switch (config.provider) {
    case 'mailgun':
      return !!(config.mailgun.apiKey && config.mailgun.domain);
    case 'sendgrid':
      return !!config.sendgrid.apiKey;
    case 'ses':
      return !!(config.ses.accessKeyId && config.ses.secretAccessKey && config.ses.region);
    case 'mailersend':
    default:
      return !!config.mailersend.apiKey;
  }
}

/**
 * Sends an email via the configured provider.
 * @param config Email configuration (selects the provider and holds its credentials)
 * @param message Provider-agnostic email content
 * @returns Promise<EmailSendResult> indicating success or failure
 */
async function dispatchEmail(config: EmailConfig, message: EmailMessage): Promise<EmailSendResult> {
  switch (config.provider) {
    case 'mailgun':
      return sendViaMailgun(message, config.mailgun.apiKey, config.mailgun.domain);
    case 'sendgrid':
      return sendViaSendGrid(message, config.sendgrid.apiKey);
    case 'ses':
      return sendViaSes(message, config.ses);
    case 'mailersend':
    default:
      return sendViaMailerSend(message, config.mailersend.apiKey);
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

    const message: EmailMessage = {
      to: recipientEmail,
      subject: template.subject,
      html: template.html,
      text: template.text,
      fromEmail: config.fromEmail,
      fromName: config.fromName,
      attachments
    };

    const result = await dispatchEmail(config, message);

    if (!result.success) {
      logger.error(`Failed to send email to ${recipientEmail}`, {
        error: result.error,
        formType,
        provider: config.provider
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
      provider: config.provider,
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

    const message: EmailMessage = {
      to: recipientEmail,
      subject,
      html,
      text,
      fromEmail: config.fromEmail,
      fromName: config.fromName
    };

    const result = await dispatchEmail(config, message);

    if (!result.success) {
      logger.error(`Failed to send confirmation email to ${recipientEmail}`, {
        error: result.error,
        submissionId,
        formType,
        provider: config.provider
      });

      return false;
    }

    logger.info(`Confirmation email sent to ${recipientEmail}`, {
      messageId: result.messageId,
      submissionId,
      formType,
      provider: config.provider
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