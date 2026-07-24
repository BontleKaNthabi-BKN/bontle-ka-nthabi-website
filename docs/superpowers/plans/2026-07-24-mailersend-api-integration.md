# MailerSend API Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Nodemailer/SMTP email transport with MailerSend's HTTP API across all three form-submission endpoints (contact, application, enquiry), with no change to templates or public function signatures.

**Architecture:** `server/utils/email-service.ts` is the sole transport boundary — `sendFormNotification()` and `sendConfirmationEmail()` keep their exact signatures and return shapes but call a new `sendViaMailerSend()` helper (built on Nitro's global `$fetch`) instead of a Nodemailer transporter. The three `server/api/submit-*.post.ts` routes only change how they build the `emailConfig` object they pass in.

**Tech Stack:** Nuxt 4 / Nitro server routes, TypeScript, MailerSend REST API (`POST https://api.mailersend.com/v1/email`), no new npm dependency (uses Nitro's built-in `$fetch`).

## Global Constraints

- Reference spec: `docs/superpowers/specs/2026-07-24-mailersend-api-integration-design.md`
- No new npm dependency — use Nitro's globally available `$fetch`, not a new HTTP client.
- Remove the `nodemailer` dependency entirely (not left installed unused).
- Sender identity: `fromEmail=noreply@bknbeautyacademy.co.za`, `fromName=Beauty Academy` (set via env vars, not hardcoded).
- MailerSend auth: `Authorization: Bearer <MAILERSEND_API_KEY>` header, JSON body.
- Attachments: base64-encoded `content` field; omit the `attachments` key entirely when there are none (do not send an empty array).
- Failures inside `sendFormNotification()` / `sendConfirmationEmail()` must be caught internally and returned as `{success: false, ...}` — never thrown — matching current behavior.
- Template loading/rendering logic in `email-service.ts` (`loadTemplate`, `replacePlaceholders`, `createEmailTemplate`) is unchanged.
- This project has no automated test framework or test files (verified: no `vitest`/`jest` config, no `*.test.ts`/`*.spec.ts` files). Verification below uses `npx tsc --noEmit` for type safety and manual curl/script calls for behavioral checks — do not introduce a new test framework as part of this plan.

---

### Task 1: Config and type foundation

**Files:**
- Modify: `app/types/api-types.ts:10-18` (`EmailConfig` interface)
- Modify: `nuxt.config.ts:12-31` (`runtimeConfig`)
- Modify: `.env.example`
- Modify: `.env` (local secrets file — not committed)

**Interfaces:**
- Produces: `EmailConfig` shape `{ apiKey: string; fromEmail: string; fromName: string }`, consumed by Task 2 (`email-service.ts`) and Task 3 (the three API routes).
- Produces: `useRuntimeConfig()` fields `mailersendApiKey`, `mailersendFromEmail`, `mailersendFromName`, consumed by Task 3.

- [ ] **Step 1: Update the `EmailConfig` type**

In `app/types/api-types.ts`, replace:

```ts
export interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}
```

with:

```ts
export interface EmailConfig {
  apiKey: string;
  fromEmail: string;
  fromName: string;
}
```

- [ ] **Step 2: Update `nuxt.config.ts` runtime config**

Replace:

```ts
  runtimeConfig: {
    // Private config that only the server can access
    recaptchaSecretKey: process.env.NUXT_RECAPTCHA_SECRET_KEY || '',
    smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
    smtpPort: process.env.SMTP_PORT || 587,
    smtpUser: process.env.SMTP_USER || '',
    smtpPass: process.env.SMTP_PASS || '',
    smtpSecure: process.env.SMTP_SECURE || 'false',
    googleDriveClientId: process.env.GOOGLE_DRIVE_CLIENT_ID || '',
```

with:

```ts
  runtimeConfig: {
    // Private config that only the server can access
    recaptchaSecretKey: process.env.NUXT_RECAPTCHA_SECRET_KEY || '',
    mailersendApiKey: process.env.MAILERSEND_API_KEY || '',
    mailersendFromEmail: process.env.MAILERSEND_FROM_EMAIL || 'noreply@bknbeautyacademy.co.za',
    mailersendFromName: process.env.MAILERSEND_FROM_NAME || 'Beauty Academy',
    googleDriveClientId: process.env.GOOGLE_DRIVE_CLIENT_ID || '',
```

(Leave the rest of the `runtimeConfig` block — `googleDrive*`, `adminEmail`, `public` — untouched.)

- [ ] **Step 3: Update `.env.example`**

Replace:

```
# Email Configuration (Required for form submissions)
# For Gmail: Use an App Password, not your regular password
# https://support.google.com/accounts/answer/185833

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password-here
```

with:

```
# Email Configuration (Required for form submissions)
# MailerSend API: https://www.mailersend.com/help/getting-started-with-mailersend-api
# Create an API token in MailerSend and set the sender to an address on your verified domain.

MAILERSEND_API_KEY=your-mailersend-api-key-here
MAILERSEND_FROM_EMAIL=noreply@bknbeautyacademy.co.za
MAILERSEND_FROM_NAME=Beauty Academy
```

- [ ] **Step 4: Update `.env`**

Apply the same replacement to the local `.env` file, keeping the real value for `MAILERSEND_API_KEY` (obtain from the MailerSend dashboard — this is a secret, do not hardcode a placeholder and forget to fill it in):

```
MAILERSEND_API_KEY=<paste real key from MailerSend dashboard>
MAILERSEND_FROM_EMAIL=noreply@bknbeautyacademy.co.za
MAILERSEND_FROM_NAME=Beauty Academy
```

Remove the old `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` lines. Leave `ADMIN_EMAIL` and everything below it untouched.

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit`

Expected: errors only in `server/utils/email-service.ts` and the three `server/api/submit-*.post.ts` files (they still reference the old `EmailConfig` shape — fixed in Tasks 2 and 3). No errors in `app/types/api-types.ts` or `nuxt.config.ts` themselves.

- [ ] **Step 6: Commit**

```bash
git add app/types/api-types.ts nuxt.config.ts .env.example
git commit -m "Switch EmailConfig and runtimeConfig to MailerSend API shape"
```

(`.env` is gitignored and is not committed — confirm with `git status` that it does not appear as a staged/tracked change.)

---

### Task 2: MailerSend transport in `email-service.ts`

**Files:**
- Modify: `server/utils/email-service.ts` (whole file)

**Interfaces:**
- Consumes: `EmailConfig` from Task 1 (`{ apiKey, fromEmail, fromName }`).
- Produces: `sendFormNotification(config: EmailConfig, recipientEmail: string, formData: any, formType: 'application' | 'contact' | 'enquiry', attachments?: { buffer: Buffer; name: string }[]): Promise<FormSubmissionResult>` — unchanged signature, consumed by Task 3.
- Produces: `sendConfirmationEmail(config: EmailConfig, recipientEmail: string, submissionId: string, formType: 'application' | 'enquiry', fullName?: string): Promise<boolean>` — unchanged signature, consumed by Task 3.

- [ ] **Step 1: Replace the file contents**

Replace the entire contents of `server/utils/email-service.ts` with:

```ts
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
    const message = error?.data?.message || error?.message || 'Unknown MailerSend error';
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
```

- [ ] **Step 2: Verify types**

Run: `npx tsc --noEmit`

Expected: no errors in `server/utils/email-service.ts`. Errors may remain in the three `server/api/submit-*.post.ts` files (fixed in Task 3).

- [ ] **Step 3: Verify the MailerSend account/credentials work end-to-end**

This is a standalone check of the real MailerSend account (domain verification, API key validity) before wiring it into the app. Create a throwaway script at the repo root:

`tmp-test-mailersend.mjs`:
```js
import { readFileSync } from 'fs';

const env = Object.fromEntries(
  readFileSync('.env', 'utf8')
    .split('\n')
    .filter(line => line.includes('=') && !line.trim().startsWith('#'))
    .map(line => {
      const idx = line.indexOf('=');
      return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
    })
);

const response = await fetch('https://api.mailersend.com/v1/email', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${env.MAILERSEND_API_KEY}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    from: { email: env.MAILERSEND_FROM_EMAIL, name: env.MAILERSEND_FROM_NAME },
    to: [{ email: env.ADMIN_EMAIL }],
    subject: 'MailerSend transport test',
    text: 'Plain text test body',
    html: '<p>HTML test body</p>'
  })
});

console.log('status:', response.status);
console.log('x-message-id:', response.headers.get('x-message-id'));
console.log('body:', await response.text());
```

Run: `node tmp-test-mailersend.mjs`

Expected: `status: 202`, an `x-message-id` value printed, and the email arrives at the `ADMIN_EMAIL` inbox. If status is 401/422, stop and check the API key / verified sender domain in the MailerSend dashboard before continuing.

Then delete the throwaway script — it must not be committed:

```bash
rm tmp-test-mailersend.mjs
```

- [ ] **Step 4: Commit**

```bash
git add server/utils/email-service.ts
git commit -m "Replace Nodemailer transport with MailerSend API in email-service"
```

---

### Task 3: Wire the three API routes to the new `EmailConfig` shape

**Files:**
- Modify: `server/api/submit-contact.post.ts:162-173`
- Modify: `server/api/submit-application.post.ts:164-175`
- Modify: `server/api/submit-enquiry.post.ts:114-125`

**Interfaces:**
- Consumes: `EmailConfig` from Task 1, `sendFormNotification`/`sendConfirmationEmail` from Task 2 (unchanged call signatures).

- [ ] **Step 1: Update `submit-contact.post.ts`**

Replace:

```ts
    // Prepare email configuration
    const emailConfig = {
      host: config.smtpHost,
      port: parseInt(config.smtpPort),
      secure: config.smtpSecure === 'true',
      auth: {
        user: config.smtpUser,
        pass: config.smtpPass
      }
    };
```

with:

```ts
    // Prepare email configuration
    const emailConfig = {
      apiKey: config.mailersendApiKey,
      fromEmail: config.mailersendFromEmail,
      fromName: config.mailersendFromName
    };
```

Then replace both occurrences of the gate condition:

```ts
    if (emailConfig.auth.user && emailConfig.auth.pass) {
```

with:

```ts
    if (emailConfig.apiKey) {
```

(There are two occurrences in this file — one before the notification email send, one before the confirmation email send. Update both.)

- [ ] **Step 2: Update `submit-application.post.ts`**

Apply the identical replacement: same `emailConfig` object literal swap, and both `if (emailConfig.auth.user && emailConfig.auth.pass) {` occurrences become `if (emailConfig.apiKey) {`.

- [ ] **Step 3: Update `submit-enquiry.post.ts`**

Apply the identical replacement: same `emailConfig` object literal swap, and both `if (emailConfig.auth.user && emailConfig.auth.pass) {` occurrences become `if (emailConfig.apiKey) {`.

- [ ] **Step 4: Verify types**

Run: `npx tsc --noEmit`

Expected: no output (clean — this is the first point where the whole repo type-checks cleanly since Task 1).

- [ ] **Step 5: Verify behaviorally against the dev server**

Start the dev server in the background:

```bash
npm run dev
```

Wait for it to report the local URL (default `http://localhost:3000`), then run each of the following (dev mode bypasses reCAPTCHA automatically since `NODE_ENV !== 'production'`). Use a unique `+tag` in each test email so the 10-minute duplicate-submission guard doesn't block repeated runs.

Enquiry (JSON):
```bash
curl -X POST http://localhost:3000/api/submit-enquiry \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"tsw603gp+enquiry1@gmail.com","enquiryType":"course_info","message":"Test enquiry via MailerSend"}'
```
Expected: JSON response with `"success":true`. Both the admin (`ADMIN_EMAIL`) and `tsw603gp+enquiry1@gmail.com` inboxes receive an email.

Contact (JSON):
```bash
curl -X POST http://localhost:3000/api/submit-contact \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"tsw603gp+contact1@gmail.com","subject":"Test Subject","message":"Test contact via MailerSend"}'
```
Expected: JSON response with `"success":true`. Both inboxes receive an email.

Application (multipart, with a file attachment):
```bash
echo "test attachment contents" > tmp-test-attachment.txt
curl -X POST http://localhost:3000/api/submit-application \
  -F "firstName=Test" \
  -F "lastName=User" \
  -F "email=tsw603gp+application1@gmail.com" \
  -F "courseSelection=Nail Technology" \
  -F "dateOfBirth=1995-01-01" \
  -F "document=@tmp-test-attachment.txt"
rm tmp-test-attachment.txt
```
Expected: JSON response with `"success":true`. Admin inbox receives an email with `tmp-test-attachment.txt` attached and intact.

- [ ] **Step 6: Verify graceful failure on an invalid API key**

With the dev server still running, temporarily edit `.env` and set `MAILERSEND_API_KEY=invalid-test-key`, then restart the dev server so it picks up the change. Re-run the enquiry curl command from Step 5.

Expected: JSON response with `"success":false`, no server crash, and a `logger.error` line in the dev server console containing `Failed to send email to` with a MailerSend 401-style error message.

Restore the real API key in `.env` and restart the dev server before continuing.

Stop the dev server once all checks pass.

- [ ] **Step 7: Commit**

```bash
git add server/api/submit-contact.post.ts server/api/submit-application.post.ts server/api/submit-enquiry.post.ts
git commit -m "Wire form submission routes to MailerSend-based EmailConfig"
```

---

### Task 4: Remove the Nodemailer dependency and final regression pass

**Files:**
- Modify: `package.json` (remove `nodemailer` from `dependencies`)
- Modify: `pnpm-lock.yaml` (regenerated by the package manager)

**Interfaces:**
- None — this task only removes an unused dependency and re-verifies the work from Tasks 1-3.

- [ ] **Step 1: Confirm no remaining references**

Run: `grep -rn "nodemailer" --include="*.ts" --include="*.json" . --exclude-dir=node_modules`

Expected: no matches (Task 2 already removed the only import; this confirms nothing else references it).

- [ ] **Step 2: Remove the dependency**

```bash
pnpm remove nodemailer
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit`

Expected: no output (clean).

Run: `npm run build`

Expected: build completes successfully with no errors.

- [ ] **Step 4: Final regression check**

Re-run all three curl checks from Task 3 Step 5 against a fresh `npm run dev` (or `npm run preview` after the build) to confirm nothing broke after the dependency removal. Use new `+tag` suffixes to avoid the duplicate-submission guard.

- [ ] **Step 5: Commit**

```bash
git add package.json pnpm-lock.yaml
git commit -m "Remove unused nodemailer dependency"
```
