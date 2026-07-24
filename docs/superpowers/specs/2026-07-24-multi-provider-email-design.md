# Multi-Provider Email Integration (MailerSend default + Mailgun, SendGrid, SES)

## Goal

Add three more transactional-email providers — Mailgun, SendGrid, Amazon SES — alongside the existing MailerSend integration, all called via their raw HTTP APIs (no SDKs, except a deliberate exception noted below). MailerSend remains the default. The active provider is selected via config (`EMAIL_PROVIDER` env var), not automatic runtime failover — switching providers is a config change, not a fallback chain.

## Context

- `server/utils/email-service.ts` currently owns both templating (`loadTemplate`, `replacePlaceholders`, `createEmailTemplate` — unaffected by this change) and the MailerSend-specific transport (`sendViaMailerSend`, using `$fetch.raw` against `https://api.mailersend.com/v1/email`).
- `sendFormNotification()` and `sendConfirmationEmail()` are the two functions the three route handlers (`server/api/submit-{contact,application,enquiry}.post.ts`) call. Their signatures must not change.
- `EmailConfig` (`app/types/api-types.ts`) is currently `{ apiKey: string; fromEmail: string; fromName: string }` — MailerSend-shaped. This needs to generalize to carry the active provider name plus that provider's credentials.
- The user wants no SDKs for Mailgun, SendGrid, or MailerSend (all three have simple bearer/basic-auth JSON or form APIs). Amazon SES is the deliberate exception process: its native HTTP API requires AWS Signature V4 request signing, which the user has confirmed should be implemented manually (Node's built-in `crypto` module), not via `@aws-sdk/client-sesv2`.
- No automated test framework exists in this project — verification is manual (live sends per provider) plus `npx tsc --noEmit`.

## Architecture

Extract provider-specific transport code out of `email-service.ts` into `server/utils/email-providers/`, one file per provider:
- `mailersend.ts` — the existing `sendViaMailerSend` logic, moved as-is (no behavior change).
- `mailgun.ts` — new.
- `sendgrid.ts` — new.
- `ses.ts` — new, includes the SigV4 signer and raw-MIME builder.

Each adapter exports a single function with the same shape:

```ts
export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  fromEmail: string;
  fromName: string;
  attachments?: { buffer: Buffer; name: string }[];
}

export interface EmailSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}
```
`mailersend.ts` exports `sendViaMailerSend(message: EmailMessage, apiKey: string): Promise<EmailSendResult>`, `mailgun.ts` exports `sendViaMailgun(message: EmailMessage, apiKey: string, domain: string): Promise<EmailSendResult>`, `sendgrid.ts` exports `sendViaSendGrid(message: EmailMessage, apiKey: string): Promise<EmailSendResult>`, `ses.ts` exports `sendViaSes(message: EmailMessage, credentials: { accessKeyId: string; secretAccessKey: string; region: string }): Promise<EmailSendResult>`.

`email-service.ts` gets a small dispatcher that replaces the current direct call to `sendViaMailerSend`:

```ts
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
```

`sendFormNotification()` and `sendConfirmationEmail()` build an `EmailMessage` (as they already build the template content) and call `dispatchEmail()` instead of `sendViaMailerSend()` directly. Their public signatures and `FormSubmissionResult`/`boolean` return shapes do not change.

## Config

### `EmailConfig` type (`app/types/api-types.ts`)

```ts
export interface EmailConfig {
  provider: 'mailersend' | 'mailgun' | 'sendgrid' | 'ses';
  fromEmail: string;
  fromName: string;
  mailersend: { apiKey: string };
  mailgun: { apiKey: string; domain: string };
  sendgrid: { apiKey: string };
  ses: { accessKeyId: string; secretAccessKey: string; region: string };
}
```
Only the active provider's credentials need real values to function; the others can be empty strings if unused — `dispatchEmail` only reads the block for the selected provider.

### `nuxt.config.ts` runtimeConfig

Replace the current `mailersendApiKey`/`mailersendFromEmail`/`mailersendFromName` with:
```ts
emailProvider: process.env.EMAIL_PROVIDER || 'mailersend',
emailFromEmail: process.env.EMAIL_FROM_EMAIL || 'noreply@bknbeautyacademy.co.za',
emailFromName: process.env.EMAIL_FROM_NAME || 'Beauty Academy',
mailersendApiKey: process.env.MAILERSEND_API_KEY || '',
mailgunApiKey: process.env.MAILGUN_API_KEY || '',
mailgunDomain: process.env.MAILGUN_DOMAIN || '',
sendgridApiKey: process.env.SENDGRID_API_KEY || '',
awsSesAccessKeyId: process.env.AWS_SES_ACCESS_KEY_ID || '',
awsSesSecretAccessKey: process.env.AWS_SES_SECRET_ACCESS_KEY || '',
awsSesRegion: process.env.AWS_SES_REGION || 'us-east-1',
```

### `.env` / `.env.example`

Replace `MAILERSEND_FROM_EMAIL`/`MAILERSEND_FROM_NAME` with the generic `EMAIL_FROM_EMAIL`/`EMAIL_FROM_NAME`, add `EMAIL_PROVIDER=mailersend`, and add commented-out placeholder blocks for the other three providers' credentials (`MAILGUN_API_KEY`, `MAILGUN_DOMAIN`, `SENDGRID_API_KEY`, `AWS_SES_ACCESS_KEY_ID`, `AWS_SES_SECRET_ACCESS_KEY`, `AWS_SES_REGION`) with a comment that only the active provider's block needs real values. `MAILERSEND_API_KEY` stays.

### Route changes (`server/api/submit-*.post.ts`)

The `emailConfig` object literal in each route becomes:
```ts
const emailConfig = {
  provider: config.emailProvider as EmailConfig['provider'],
  fromEmail: config.emailFromEmail,
  fromName: config.emailFromName,
  mailersend: { apiKey: config.mailersendApiKey },
  mailgun: { apiKey: config.mailgunApiKey, domain: config.mailgunDomain },
  sendgrid: { apiKey: config.sendgridApiKey },
  ses: {
    accessKeyId: config.awsSesAccessKeyId,
    secretAccessKey: config.awsSesSecretAccessKey,
    region: config.awsSesRegion
  }
};
```
The existing gate `if (emailConfig.apiKey)` (checking MailerSend's key specifically) becomes a per-provider check — a small `hasCredentials(emailConfig)` helper in `email-service.ts` that switches on `provider` and checks that provider's required fields are non-empty, so a partially-configured non-default provider doesn't silently attempt to send with blank credentials.

## Per-provider transport details

### MailerSend (`mailersend.ts`) — unchanged behavior, moved only
JSON POST to `https://api.mailersend.com/v1/email`, `Authorization: Bearer <apiKey>`, base64 `content` per attachment, `attachments` key omitted when empty. Error handling captures HTTP status + `error.data.errors` (as already fixed in the prior branch).

### Mailgun (`mailgun.ts`)
`POST https://api.mailgun.net/v3/{domain}/messages`, **not JSON** — `multipart/form-data` via Node's global `FormData`/`Blob` (Node 18+, no library needed). Auth: HTTP Basic, `Authorization: Basic ${Buffer.from('api:' + apiKey).toString('base64')}`. Fields: `from` (`"${fromName} <${fromEmail}>"`), `to`, `subject`, `text`, `html`, and one `attachment` field per file (`form.append('attachment', new Blob([buffer]), filename)`). Do not set `Content-Type` manually — `fetch` sets the multipart boundary automatically when the body is a `FormData`. Success: HTTP 200 with JSON `{"id": "<...>", "message": "Queued..."}` — use `id` as `messageId`. Errors: non-200 with JSON `{"message": "..."}` — surface `message` plus the HTTP status.

### SendGrid (`sendgrid.ts`)
JSON POST to `https://api.sendgrid.com/v3/mail/send`, `Authorization: Bearer <apiKey>`. Body:
```json
{
  "personalizations": [{ "to": [{ "email": "<to>" }] }],
  "from": { "email": "<fromEmail>", "name": "<fromName>" },
  "subject": "<subject>",
  "content": [
    { "type": "text/plain", "value": "<text>" },
    { "type": "text/html", "value": "<html>" }
  ],
  "attachments": [{ "content": "<base64>", "filename": "<name>", "type": "application/octet-stream", "disposition": "attachment" }]
}
```
`attachments` key omitted when there are none. Success: HTTP 202, empty body, `X-Message-Id` response header — use `$fetch.raw` (as MailerSend's adapter does) to read it. Errors: JSON body `{"errors": [{"message": "...", "field": "..."}]}` — join the `errors[].message` values plus HTTP status into the error string.

### Amazon SES (`ses.ts`) — the complex one, two sub-parts

**1. Request signing (AWS SigV4).** Endpoint: `POST https://email.{region}.amazonaws.com/v2/email/outbound-emails`, JSON body, service name `ses`. Implement the standard 4-step SigV4 algorithm with Node's `crypto` (`createHash('sha256')`, `createHmac('sha256', key)`):
1. **Canonical request**: `METHOD\nURI\nQUERY\nCANONICAL_HEADERS\nSIGNED_HEADERS\nHASHED_PAYLOAD` — headers to sign are `content-type`, `host`, `x-amz-date`; `HASHED_PAYLOAD` is the hex SHA-256 of the JSON body.
2. **String to sign**: `AWS4-HMAC-SHA256\n{amzDate}\n{dateStamp}/{region}/ses/aws4_request\n{hex SHA-256 of canonical request}`.
3. **Signing key**: `kDate = HMAC("AWS4" + secretKey, dateStamp)`, `kRegion = HMAC(kDate, region)`, `kService = HMAC(kRegion, "ses")`, `kSigning = HMAC(kService, "aws4_request")`.
4. **Signature**: `HMAC(kSigning, stringToSign)` as hex, placed in `Authorization: AWS4-HMAC-SHA256 Credential={accessKeyId}/{dateStamp}/{region}/ses/aws4_request, SignedHeaders=content-type;host;x-amz-date, Signature={signature}`.
Required headers on the request: `Host`, `X-Amz-Date` (ISO8601 basic format, e.g. `20260724T120000Z`), `Content-Type: application/json`, `Authorization` as above.

**2. Body shape.** Without attachments, use the `Simple` content form:
```json
{
  "FromEmailAddress": "<fromName> <<fromEmail>>",
  "Destination": { "ToAddresses": ["<to>"] },
  "Content": {
    "Simple": {
      "Subject": { "Data": "<subject>", "Charset": "UTF-8" },
      "Body": {
        "Text": { "Data": "<text>", "Charset": "UTF-8" },
        "Html": { "Data": "<html>", "Charset": "UTF-8" }
      }
    }
  }
}
```
With attachments, SES v2's `Simple` content has no attachment support — build a raw MIME message (a `multipart/mixed` message containing a `multipart/alternative` text+html part and one attachment part per file, base64-encoded body, CRLF line endings) and send it base64-encoded as `Content.Raw.Data`:
```json
{ "FromEmailAddress": "...", "Destination": {"ToAddresses": ["..."]}, "Content": { "Raw": { "Data": "<base64 of full raw MIME message>" } } }
```
Success: HTTP 200 with JSON `{"MessageId": "..."}`. Errors: 4xx with a JSON body containing a `message` field — surface it plus HTTP status.

## Error handling

Every adapter catches its own request/response errors internally and returns `{success: false, error: <string>}` — never throws — matching the existing MailerSend adapter's contract (HTTP status + provider-specific error detail folded into the string). `sendFormNotification()`/`sendConfirmationEmail()` keep their outer try/catch as a second net, unchanged from today.

## Testing

No automated test framework in this project (established convention) — manual verification per provider:
- MailerSend: already covered by the existing branch's tests; re-verify only that routing through the new `dispatchEmail()` still works (regression, not new behavior).
- Mailgun, SendGrid, SES: each needs real credentials from the user (not yet provided) before a live send can be tested. Attachment delivery should be verified for at least one provider using each of the two attachment mechanisms (base64-JSON for SendGrid, multipart-form for Mailgun, raw-MIME for SES).
- Switching `EMAIL_PROVIDER` between all four values and confirming `dispatchEmail()` routes to the correct adapter (can be checked via `logger` output / which adapter's HTTP call fires, without necessarily needing all four providers' real credentials for a pure routing check).

## Out of scope

- Automatic runtime failover between providers if the active one fails (explicitly rejected by the user — config-based switching only).
- Any SDK usage for Mailgun, SendGrid, or MailerSend.
- AWS SDK usage for SES (manual SigV4 per the user's explicit choice).
- Provider-specific advanced features (SendGrid dynamic templates, Mailgun tracking, SES configuration sets, MailerSend template IDs) — plain HTML/text sends only, matching current behavior.
