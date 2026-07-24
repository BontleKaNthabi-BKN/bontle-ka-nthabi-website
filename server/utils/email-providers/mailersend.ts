import type { EmailMessage, EmailSendResult } from './types';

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

const MAILERSEND_API_URL = 'https://api.mailersend.com/v1/email';

/**
 * Sends a single email via the MailerSend HTTP API.
 * @param message Provider-agnostic email content
 * @param apiKey MailerSend API key
 * @returns Promise<EmailSendResult> indicating success or failure
 */
export async function sendViaMailerSend(message: EmailMessage, apiKey: string): Promise<EmailSendResult> {
  const payload: MailerSendPayload = {
    from: { email: message.fromEmail, name: message.fromName },
    to: [{ email: message.to }],
    subject: message.subject,
    text: message.text,
    html: message.html
  };

  if (message.attachments && message.attachments.length > 0) {
    payload.attachments = message.attachments.map(attachment => ({
      content: attachment.buffer.toString('base64'),
      filename: attachment.name,
      disposition: 'attachment'
    }));
  }

  try {
    const response = await $fetch.raw(MAILERSEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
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
