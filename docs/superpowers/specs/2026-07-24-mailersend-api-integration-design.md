# MailerSend API Integration (Replace Nodemailer)

## Goal

Replace the SMTP-based Nodemailer transport in `server/utils/email-service.ts` with MailerSend's HTTP API, used by all three form submission endpoints (contact, application, enquiry). Template rendering and the public function signatures stay the same — only the transport changes.

## Context

- Nodemailer (`nodemailer` npm package) currently sends via SMTP using `SMTP_HOST/PORT/USER/PASS/SECURE` env vars, wired through `nuxt.config.ts` runtimeConfig into `EmailConfig` (`app/types/api-types.ts`).
- `sendFormNotification()` and `sendConfirmationEmail()` in `server/utils/email-service.ts` are the only two functions that touch the transport. Both are called from `server/api/submit-contact.post.ts`, `submit-application.post.ts`, and `submit-enquiry.post.ts`, each of which independently builds an `emailConfig` object from runtime config and gates sending on `emailConfig.auth.user && emailConfig.auth.pass`.
- Templates live in `server/templates/*-html-template.html` / `*-text-template.txt` and are filled via `{{placeholder}}` substitution in `loadTemplate()` — this logic does not touch the transport and is unchanged.
- The user has an active MailerSend account with API key and verified sending domain already configured.

## Approach

Call MailerSend's REST API directly (`POST https://api.mailersend.com/v1/email`) using Nitro's built-in `$fetch` — no new npm dependency. Auth via `Authorization: Bearer <MAILERSEND_API_KEY>` header.

### Config changes

- `EmailConfig` (`app/types/api-types.ts`): change from `{ host, port, secure, auth: { user, pass } }` to `{ apiKey: string; fromEmail: string; fromName: string }`.
- `nuxt.config.ts` runtimeConfig: remove `smtpHost`, `smtpPort`, `smtpUser`, `smtpPass`, `smtpSecure`; add `mailersendApiKey` (from `MAILERSEND_API_KEY`), `mailersendFromEmail` (from `MAILERSEND_FROM_EMAIL`), `mailersendFromName` (from `MAILERSEND_FROM_NAME`).
- `.env` / `.env.example`: remove `SMTP_*` vars, add:
  ```
  MAILERSEND_API_KEY=
  MAILERSEND_FROM_EMAIL=noreply@bknbeautyacademy.co.za
  MAILERSEND_FROM_NAME=Beauty Academy
  ```
  `ADMIN_EMAIL` is unchanged.

### Transport implementation (`server/utils/email-service.ts`)

- Remove the `nodemailer` import and `createTransporter()`.
- Add a `sendViaMailerSend(config, { to, subject, html, text, attachments })` helper that POSTs the MailerSend payload:
  ```json
  {
    "from": { "email": "<fromEmail>", "name": "<fromName>" },
    "to": [{ "email": "<to>" }],
    "subject": "<subject>",
    "text": "<text>",
    "html": "<html>",
    "attachments": [{ "content": "<base64>", "filename": "<name>", "disposition": "attachment" }]
  }
  ```
  Attachments convert from `Buffer` to base64 via `.toString('base64')`. `attachments` is omitted entirely when there are none (MailerSend rejects empty arrays in some cases — omit the key rather than sending `[]`).
- `sendFormNotification()` and `sendConfirmationEmail()` keep their existing signatures and return shapes (`FormSubmissionResult` / `boolean`), just calling `sendViaMailerSend()` instead of `transporter.sendMail()`.
- On success, log the `X-Message-Id` response header (MailerSend's equivalent of Nodemailer's `messageId`). On non-2xx, catch and log `error.data?.message` (ofetch surfaces MailerSend's JSON error body on `FetchError.data`), and return the same `{success: false, errors: [...]}` shape used today.

### API route changes

In each of `submit-contact.post.ts`, `submit-application.post.ts`, `submit-enquiry.post.ts`:
- Replace the SMTP-shaped `emailConfig` object with:
  ```ts
  const emailConfig = {
    apiKey: config.mailersendApiKey,
    fromEmail: config.mailersendFromEmail,
    fromName: config.mailersendFromName
  };
  ```
- Replace the `emailConfig.auth.user && emailConfig.auth.pass` gate (used before both the notification and confirmation email calls) with `emailConfig.apiKey`.

### Dependency cleanup

- `pnpm remove nodemailer` from `package.json`.
- No new dependency is added (Nitro's `$fetch` is already globally available in server code).

## Error handling

Unchanged behavior: failures inside `sendFormNotification()` / `sendConfirmationEmail()` are caught internally, logged via the existing `logger`, and returned as `{success: false, ...}` rather than thrown — so a MailerSend outage or misconfiguration degrades exactly like an SMTP outage does today (the form submission still records successfully; only the `emailSent` flag turns false).

## Testing

Manual end-to-end test of all three forms (contact, application with a file attachment, enquiry) against the live MailerSend API key/domain, confirming: admin notification received, user confirmation received, attachment arrives intact on the application form, and error logging behaves correctly if the API key is temporarily invalidated.

## Out of scope

- MailerSend SMTP relay (explicitly rejected in favor of the HTTP API per user request).
- MailerSend template editor / dynamic templates (existing local HTML/text templates are kept as-is).
- Retry/backoff logic beyond what exists today (none currently — single attempt, log and report failure).
