import { createHash, createHmac, randomBytes } from 'crypto';
import type { EmailMessage, EmailSendResult } from './types';

interface SesCredentials {
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
}

function hmac(key: Buffer | string, data: string): Buffer {
  return createHmac('sha256', key).update(data, 'utf8').digest();
}

function sha256Hex(data: string): string {
  return createHash('sha256').update(data, 'utf8').digest('hex');
}

function getSigningKey(secretAccessKey: string, dateStamp: string, region: string, service: string): Buffer {
  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  return hmac(kService, 'aws4_request');
}

/**
 * Signs a request to the SES v2 API using AWS Signature Version 4.
 * @param credentials AWS access key ID, secret access key, and region
 * @param host SES regional API host (e.g. email.us-east-1.amazonaws.com)
 * @param path Request path (e.g. /v2/email/outbound-emails)
 * @param body The exact JSON request body string that will be sent
 * @returns Headers to attach to the request (Content-Type, Host, X-Amz-Date, Authorization)
 */
function signSesRequest(
  credentials: SesCredentials,
  host: string,
  path: string,
  body: string
): { headers: Record<string, string> } {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const service = 'ses';

  const canonicalHeaders = `content-type:application/json\nhost:${host}\nx-amz-date:${amzDate}\n`;
  const signedHeaders = 'content-type;host;x-amz-date';
  const hashedPayload = sha256Hex(body);

  const canonicalRequest = [
    'POST',
    path,
    '',
    canonicalHeaders,
    signedHeaders,
    hashedPayload
  ].join('\n');

  const credentialScope = `${dateStamp}/${credentials.region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest)
  ].join('\n');

  const signingKey = getSigningKey(credentials.secretAccessKey, dateStamp, credentials.region, service);
  const signature = createHmac('sha256', signingKey).update(stringToSign, 'utf8').digest('hex');

  const authorizationHeader = `AWS4-HMAC-SHA256 Credential=${credentials.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return {
    headers: {
      'Content-Type': 'application/json',
      Host: host,
      'X-Amz-Date': amzDate,
      Authorization: authorizationHeader
    }
  };
}

function encodeHeaderValue(value: string): string {
  const sanitized = value.replace(/[\r\n]/g, ' ');
  if (/^[\x00-\x7F]*$/.test(sanitized)) {
    return sanitized;
  }
  return `=?UTF-8?B?${Buffer.from(sanitized, 'utf8').toString('base64')}?=`;
}

function wrapBase64(content: string): string {
  return content.match(/.{1,76}/g)?.join('\r\n') || content;
}

/**
 * Builds a raw multipart/mixed MIME message (text + HTML alternative, plus attachments).
 * Required because SES v2's Content.Simple shape has no attachment support.
 * @param message Provider-agnostic email content
 * @returns The full raw MIME message as a string (CRLF line endings)
 */
function buildRawMimeMessage(message: EmailMessage): string {
  const boundary = `mixed-${randomBytes(16).toString('hex')}`;
  const altBoundary = `alt-${randomBytes(16).toString('hex')}`;

  const textBase64 = wrapBase64(Buffer.from(message.text, 'utf8').toString('base64'));
  const htmlBase64 = wrapBase64(Buffer.from(message.html, 'utf8').toString('base64'));

  const lines: string[] = [
    `From: ${encodeHeaderValue(message.fromName)} <${message.fromEmail}>`,
    `To: ${message.to}`,
    `Subject: ${encodeHeaderValue(message.subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    '',
    `--${altBoundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    textBase64,
    '',
    `--${altBoundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    htmlBase64,
    '',
    `--${altBoundary}--`
  ];

  for (const attachment of message.attachments || []) {
    const base64Content = attachment.buffer.toString('base64');
    const wrapped = wrapBase64(base64Content);
    lines.push(
      `--${boundary}`,
      'Content-Type: application/octet-stream',
      'Content-Transfer-Encoding: base64',
      `Content-Disposition: attachment; filename="${encodeHeaderValue(attachment.name).replace(/[\\"]/g, '\\$&')}"`,
      '',
      wrapped,
      ''
    );
  }

  lines.push(`--${boundary}--`, '');

  return lines.join('\r\n');
}

/**
 * Sends a single email via the Amazon SES v2 HTTP API, manually SigV4-signed.
 * @param message Provider-agnostic email content
 * @param credentials AWS access key ID, secret access key, and region
 * @returns Promise<EmailSendResult> indicating success or failure
 */
export async function sendViaSes(message: EmailMessage, credentials: SesCredentials): Promise<EmailSendResult> {
  try {
    const host = `email.${credentials.region}.amazonaws.com`;
    const path = '/v2/email/outbound-emails';
    const url = `https://${host}${path}`;

    const hasAttachments = !!message.attachments && message.attachments.length > 0;

    const body = hasAttachments
      ? JSON.stringify({
          FromEmailAddress: `${message.fromName} <${message.fromEmail}>`,
          Destination: { ToAddresses: [message.to] },
          Content: { Raw: { Data: Buffer.from(buildRawMimeMessage(message), 'utf8').toString('base64') } }
        })
      : JSON.stringify({
          FromEmailAddress: `${message.fromName} <${message.fromEmail}>`,
          Destination: { ToAddresses: [message.to] },
          Content: {
            Simple: {
              Subject: { Data: message.subject, Charset: 'UTF-8' },
              Body: {
                Text: { Data: message.text, Charset: 'UTF-8' },
                Html: { Data: message.html, Charset: 'UTF-8' }
              }
            }
          }
        });

    const { headers } = signSesRequest(credentials, host, path, body);

    const response: any = await $fetch(url, {
      method: 'POST',
      headers,
      body
    });

    return {
      success: true,
      messageId: response?.MessageId || undefined
    };
  } catch (error: any) {
    const status = error?.response?.status ?? error?.status;
    const baseMessage = error?.data?.message || error?.message || 'Unknown SES error';
    const errorMessage = [status ? `HTTP ${status}` : null, baseMessage].filter(Boolean).join(' - ');
    return { success: false, error: errorMessage };
  }
}
