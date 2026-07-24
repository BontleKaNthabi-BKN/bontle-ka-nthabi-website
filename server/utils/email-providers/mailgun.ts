import type { EmailMessage, EmailSendResult } from './types';

/**
 * Sends a single email via the Mailgun HTTP API.
 * @param message Provider-agnostic email content
 * @param apiKey Mailgun private API key
 * @param domain Mailgun sending domain (e.g. mg.example.com)
 * @returns Promise<EmailSendResult> indicating success or failure
 */
export async function sendViaMailgun(
  message: EmailMessage,
  apiKey: string,
  domain: string
): Promise<EmailSendResult> {
  const form = new FormData();
  form.append('from', `${message.fromName} <${message.fromEmail}>`);
  form.append('to', message.to);
  form.append('subject', message.subject);
  form.append('text', message.text);
  form.append('html', message.html);

  if (message.attachments && message.attachments.length > 0) {
    for (const attachment of message.attachments) {
      form.append('attachment', new Blob([new Uint8Array(attachment.buffer)]), attachment.name);
    }
  }

  const auth = Buffer.from(`api:${apiKey}`).toString('base64');

  try {
    const response: any = await $fetch(`https://api.mailgun.net/v3/${domain}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`
      },
      body: form
    });

    return {
      success: true,
      messageId: response?.id || undefined
    };
  } catch (error: any) {
    const status = error?.response?.status ?? error?.status;
    const baseMessage = error?.data?.message || error?.message || 'Unknown Mailgun error';
    const errorMessage = [status ? `HTTP ${status}` : null, baseMessage].filter(Boolean).join(' - ');
    return { success: false, error: errorMessage };
  }
}
