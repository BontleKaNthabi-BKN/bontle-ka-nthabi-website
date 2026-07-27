import type { EmailMessage, EmailSendResult } from './types';

interface SendGridAttachment {
  content: string;
  filename: string;
  type: string;
  disposition: 'attachment';
}

interface SendGridPayload {
  personalizations: { to: { email: string }[] }[];
  from: { email: string; name: string };
  subject: string;
  content: { type: string; value: string }[];
  attachments?: SendGridAttachment[];
}

const SENDGRID_API_URL = 'https://api.sendgrid.com/v3/mail/send';

/**
 * Sends a single email via the SendGrid HTTP API.
 * @param message Provider-agnostic email content
 * @param apiKey SendGrid API key
 * @returns Promise<EmailSendResult> indicating success or failure
 */
export async function sendViaSendGrid(message: EmailMessage, apiKey: string): Promise<EmailSendResult> {
  const payload: SendGridPayload = {
    personalizations: [{ to: [{ email: message.to }] }],
    from: { email: message.fromEmail, name: message.fromName },
    subject: message.subject,
    content: [
      { type: 'text/plain', value: message.text },
      { type: 'text/html', value: message.html }
    ]
  };

  if (message.attachments && message.attachments.length > 0) {
    payload.attachments = message.attachments.map(attachment => ({
      content: attachment.buffer.toString('base64'),
      filename: attachment.name,
      type: 'application/octet-stream',
      disposition: 'attachment'
    }));
  }

  try {
    const response = await $fetch.raw(SENDGRID_API_URL, {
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
    const errorList = error?.data?.errors;
    const details = Array.isArray(errorList)
      ? errorList.map((e: any) => e.message).filter(Boolean).join('; ')
      : undefined;
    const baseMessage = details || error?.message || 'Unknown SendGrid error';
    const errorMessage = [status ? `HTTP ${status}` : null, baseMessage].filter(Boolean).join(' - ');
    return { success: false, error: errorMessage };
  }
}
