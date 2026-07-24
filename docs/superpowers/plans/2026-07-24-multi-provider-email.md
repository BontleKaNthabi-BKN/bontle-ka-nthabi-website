# Multi-Provider Email Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Mailgun, SendGrid, and Amazon SES as selectable email providers alongside the existing MailerSend integration, all via raw HTTP APIs (SES via manually-implemented AWS SigV4, no AWS SDK). MailerSend stays the default; the active provider is chosen via the `EMAIL_PROVIDER` env var — no automatic runtime failover between providers.

**Architecture:** `server/utils/email-providers/` gets one adapter file per provider (`mailersend.ts`, `mailgun.ts`, `sendgrid.ts`, `ses.ts`), each exporting a `sendVia*(message: EmailMessage, credentials): Promise<EmailSendResult>` function with a shared, provider-agnostic message shape. `server/utils/email-service.ts` keeps owning templating and the two public functions (`sendFormNotification`, `sendConfirmationEmail` — signatures unchanged) but delegates the actual send to a small `dispatchEmail()` switch that picks the adapter based on `config.provider`.

**Tech Stack:** Nuxt 4 / Nitro server routes, TypeScript, Node 18+ built-ins (`crypto`, global `fetch`/`FormData`/`Blob`), Nitro's `$fetch`. No new npm dependencies.

## Global Constraints

- Reference spec: `docs/superpowers/specs/2026-07-24-multi-provider-email-design.md`
- No new npm dependencies for Mailgun, SendGrid, or MailerSend (raw HTTP API only).
- No AWS SDK for SES — AWS Signature V4 request signing is implemented manually using Node's built-in `crypto` module, per the user's explicit choice.
- MailerSend remains the default provider (`EMAIL_PROVIDER` unset or `mailersend`).
- Provider selection is config-driven only — no automatic runtime failover from one provider to another on failure.
- `sendFormNotification()` and `sendConfirmationEmail()` in `server/utils/email-service.ts` must keep their exact existing signatures and return shapes (`FormSubmissionResult` / `boolean`) — the three route handlers call them unchanged.
- Every adapter must catch its own request/response errors internally and return `{success: false, error: <string>}` — never throw — matching the existing MailerSend adapter's contract (HTTP status + provider error detail folded into the error string).
- `loadTemplate`, `replacePlaceholders`, `createEmailTemplate` in `email-service.ts` are untouched by this plan.
- This project has no automated test framework (no vitest/jest, no `*.test.ts` files) — verification is `npx tsc --noEmit` plus manual live-API checks. Do not introduce a test framework.
- Live testing for Mailgun, SendGrid, and SES requires real credentials from the human, not yet provided at plan-writing time. If an implementer reaches a live-test step and credentials aren't available, report `DONE_WITH_CONCERNS` noting the pending live verification rather than blocking — the code and `tsc` verification still need to be complete and correct.

---

### Task 1: Config and type foundation

**Files:**
- Modify: `app/types/api-types.ts:10-14` (`EmailConfig` interface)
- Modify: `nuxt.config.ts:12-22` (`runtimeConfig`)
- Modify: `.env.example`
- Modify: `.env` (local secrets file — not committed)

**Interfaces:**
- Produces: `EmailConfig` shape `{ provider, fromEmail, fromName, mailersend: {apiKey}, mailgun: {apiKey, domain}, sendgrid: {apiKey}, ses: {accessKeyId, secretAccessKey, region} }`, consumed by Task 2 (`email-service.ts`, adapters) and Task 3 (the three API routes).
- Produces: `useRuntimeConfig()` fields `emailProvider`, `emailFromEmail`, `emailFromName`, `mailersendApiKey`, `mailgunApiKey`, `mailgunDomain`, `sendgridApiKey`, `awsSesAccessKeyId`, `awsSesSecretAccessKey`, `awsSesRegion`, consumed by Task 3.

- [ ] **Step 1: Update the `EmailConfig` type**

In `app/types/api-types.ts`, replace:

```ts
export interface EmailConfig {
  apiKey: string;
  fromEmail: string;
  fromName: string;
}
```

with:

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

- [ ] **Step 2: Update `nuxt.config.ts` runtime config**

Replace:

```ts
  runtimeConfig: {
    // Private config that only the server can access
    recaptchaSecretKey: process.env.NUXT_RECAPTCHA_SECRET_KEY || '',
    mailersendApiKey: process.env.MAILERSEND_API_KEY || '',
    mailersendFromEmail: process.env.MAILERSEND_FROM_EMAIL || 'noreply@bknbeautyacademy.co.za',
    mailersendFromName: process.env.MAILERSEND_FROM_NAME || 'Beauty Academy',
    googleDriveClientId: process.env.GOOGLE_DRIVE_CLIENT_ID || '',
```

with:

```ts
  runtimeConfig: {
    // Private config that only the server can access
    recaptchaSecretKey: process.env.NUXT_RECAPTCHA_SECRET_KEY || '',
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
    googleDriveClientId: process.env.GOOGLE_DRIVE_CLIENT_ID || '',
```

(Leave the rest of the `runtimeConfig` block — `googleDrive*`, `adminEmail`, `public` — untouched.)

- [ ] **Step 3: Update `.env.example`**

Replace:

```
# Email Configuration (Required for form submissions)
# MailerSend API: https://www.mailersend.com/help/getting-started-with-mailersend-api
# Create an API token in MailerSend and set the sender to an address on your verified domain.
#
# Note on production/hosted deploys: these MAILERSEND_* names only take effect if present at
# BUILD time (Nuxt's runtimeConfig bakes process.env values into the build artifact). If your
# container/artifact is built once and secrets are injected only at deploy/run time, set the
# NUXT_-prefixed runtime override instead: NUXT_MAILERSEND_API_KEY, NUXT_MAILERSEND_FROM_EMAIL,
# NUXT_MAILERSEND_FROM_NAME. This mirrors the existing NUXT_RECAPTCHA_SECRET_KEY convention below.

MAILERSEND_API_KEY=your-mailersend-api-key-here
MAILERSEND_FROM_EMAIL=noreply@bknbeautyacademy.co.za
MAILERSEND_FROM_NAME=Beauty Academy
```

with:

```
# Email Configuration (Required for form submissions)
# EMAIL_PROVIDER selects which provider actually sends: mailersend (default), mailgun, sendgrid, or ses.
# Only the selected provider's credentials below need real values — the others can stay blank.
#
# Note on production/hosted deploys: these *_API_KEY / EMAIL_FROM_* names only take effect if
# present at BUILD time (Nuxt's runtimeConfig bakes process.env values into the build artifact).
# If your container/artifact is built once and secrets are injected only at deploy/run time, use
# the NUXT_-prefixed runtime override instead (e.g. NUXT_MAILERSEND_API_KEY, NUXT_EMAIL_FROM_EMAIL),
# mirroring the existing NUXT_RECAPTCHA_SECRET_KEY convention below.

EMAIL_PROVIDER=mailersend
EMAIL_FROM_EMAIL=noreply@bknbeautyacademy.co.za
EMAIL_FROM_NAME=Beauty Academy

# MailerSend API: https://www.mailersend.com/help/getting-started-with-mailersend-api
MAILERSEND_API_KEY=your-mailersend-api-key-here

# Mailgun API: https://documentation.mailgun.com/en/latest/api-sending.html
# MAILGUN_API_KEY=your-mailgun-api-key-here
# MAILGUN_DOMAIN=mg.your-domain.com

# SendGrid API: https://docs.sendgrid.com/api-reference/mail-send/mail-send
# SENDGRID_API_KEY=your-sendgrid-api-key-here

# Amazon SES v2 API: https://docs.aws.amazon.com/ses/latest/APIReference-V2/
# AWS_SES_ACCESS_KEY_ID=your-aws-access-key-id
# AWS_SES_SECRET_ACCESS_KEY=your-aws-secret-access-key
# AWS_SES_REGION=us-east-1
```

- [ ] **Step 4: Update `.env`**

Apply the same replacement to the local `.env` file. Keep the existing real `MAILERSEND_API_KEY` value and the existing sandbox `MAILERSEND_FROM_EMAIL`/`MAILERSEND_FROM_NAME` values, but rename the latter two to the generic `EMAIL_FROM_EMAIL`/`EMAIL_FROM_NAME` and add `EMAIL_PROVIDER=mailersend`. Leave `MAILGUN_*`, `SENDGRID_API_KEY`, `AWS_SES_*` unset (commented out or omitted) — they're not needed until Tasks 4-6 have real credentials. Leave `ADMIN_EMAIL` and everything below it untouched.

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit`

Expected: errors only in `server/utils/email-service.ts` and the three `server/api/submit-*.post.ts` files (they still reference the old `EmailConfig` shape — fixed in Tasks 2 and 3). No errors in `app/types/api-types.ts` or `nuxt.config.ts` themselves. Pre-existing unrelated errors (nuxt.config.ts module-options typing, `~/app/types/form-types` path-alias resolution, google-drive.ts nullability) are expected and out of scope.

- [ ] **Step 6: Commit**

```bash
git add app/types/api-types.ts nuxt.config.ts .env.example
git commit -m "Expand EmailConfig and runtimeConfig for multi-provider email support"
```

(`.env` is gitignored and is not committed — confirm with `git status` that it does not appear as a staged/tracked change.)

---

### Task 2: Extract MailerSend adapter and add the provider dispatcher

**Files:**
- Create: `server/utils/email-providers/types.ts`
- Create: `server/utils/email-providers/mailersend.ts`
- Modify: `server/utils/email-service.ts` (whole file)

**Interfaces:**
- Consumes: `EmailConfig` from Task 1.
- Produces: `EmailMessage` / `EmailSendResult` interfaces in `email-providers/types.ts`, consumed by Tasks 4, 5, 6 (the other adapters) and by `email-service.ts`'s `dispatchEmail()`.
- Produces: `sendViaMailerSend(message: EmailMessage, apiKey: string): Promise<EmailSendResult>` in `email-providers/mailersend.ts`.
- Produces: `sendFormNotification(...)` / `sendConfirmationEmail(...)` — same signatures as before, consumed unchanged by Task 3.

- [ ] **Step 1: Create the shared provider types**

Create `server/utils/email-providers/types.ts`:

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

- [ ] **Step 2: Create the MailerSend adapter**

Create `server/utils/email-providers/mailersend.ts`:

```ts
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
```

- [ ] **Step 3: Rewrite `email-service.ts` to use the dispatcher**

Replace the entire contents of `server/utils/email-service.ts` with:

```ts
// Email service for the beauty academy website

import { promises as fsPromises } from 'fs';
import { resolve } from 'path';
import type { EmailConfig, FormSubmissionResult } from '../../app/types/api-types';
import type { EmailMessage, EmailSendResult } from './email-providers/types';
import { sendViaMailerSend } from './email-providers/mailersend';
import { logger } from './logger';

interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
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
```

- [ ] **Step 4: Verify types**

Run: `npx tsc --noEmit`

Expected: no errors in `server/utils/email-service.ts` or `server/utils/email-providers/*.ts`. Errors may remain in the three `server/api/submit-*.post.ts` files (fixed in Task 3).

- [ ] **Step 5: Commit**

```bash
git add server/utils/email-providers/types.ts server/utils/email-providers/mailersend.ts server/utils/email-service.ts
git commit -m "Extract MailerSend into its own adapter behind a provider dispatcher"
```

---

### Task 3: Wire the three API routes to the new `EmailConfig` shape

**Files:**
- Modify: `server/api/submit-contact.post.ts:165-177,214` (build `emailConfig`, both `hasEmailCredentials` gates)
- Modify: `server/api/submit-application.post.ts:167-175,209` (same)
- Modify: `server/api/submit-enquiry.post.ts:117-125,156` (same)

**Interfaces:**
- Consumes: `EmailConfig` from Task 1, `hasEmailCredentials`, `sendFormNotification`, `sendConfirmationEmail` from Task 2.

- [ ] **Step 1: Update `submit-contact.post.ts`**

Add the import (alongside the existing `sendFormNotification, sendConfirmationEmail` import from `'../utils/email-service'`):

```ts
import { sendFormNotification, sendConfirmationEmail, hasEmailCredentials } from '../utils/email-service';
```

Replace:

```ts
    // Prepare email configuration
    const emailConfig = {
      apiKey: config.mailersendApiKey,
      fromEmail: config.mailersendFromEmail,
      fromName: config.mailersendFromName
    };
```

with:

```ts
    // Prepare email configuration
    const emailConfig = {
      provider: config.emailProvider as 'mailersend' | 'mailgun' | 'sendgrid' | 'ses',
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

Then replace both occurrences of the gate condition:

```ts
    if (emailConfig.apiKey) {
```

with:

```ts
    if (hasEmailCredentials(emailConfig)) {
```

(There are two occurrences in this file — one before the notification email send, one before the confirmation email send. Update both.)

- [ ] **Step 2: Update `submit-application.post.ts`**

Apply the identical replacement: same import addition, same `emailConfig` object literal swap, and both `if (emailConfig.apiKey) {` occurrences become `if (hasEmailCredentials(emailConfig)) {`.

- [ ] **Step 3: Update `submit-enquiry.post.ts`**

Apply the identical replacement: same import addition, same `emailConfig` object literal swap, and both `if (emailConfig.apiKey) {` occurrences become `if (hasEmailCredentials(emailConfig)) {`.

- [ ] **Step 4: Verify types**

Run: `npx tsc --noEmit`

Expected: no `EmailConfig`/`emailConfig`/`hasEmailCredentials`-related errors. Pre-existing unrelated errors (as noted in Task 1 Step 5) are fine.

- [ ] **Step 5: Verify behaviorally against the dev server (default MailerSend path)**

This is a regression check — confirm the default provider still works exactly as before after the refactor. Start the dev server in the background (`npm run dev`), then run the same three curl checks used for the original MailerSend integration (unique `+tag` per test to dodge the 10-minute duplicate-submission guard):

```bash
curl -X POST http://localhost:3000/api/submit-enquiry \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"tsw603gp+mp-enquiry1@gmail.com","enquiryType":"course_info","message":"Regression test after multi-provider refactor"}'
```

Expected: `"success":true`, and the admin inbox receives the notification.

Stop the dev server once the check passes.

- [ ] **Step 6: Commit**

```bash
git add server/api/submit-contact.post.ts server/api/submit-application.post.ts server/api/submit-enquiry.post.ts
git commit -m "Wire form submission routes to the multi-provider EmailConfig shape"
```

---

### Task 4: Mailgun adapter

**Files:**
- Create: `server/utils/email-providers/mailgun.ts`
- Modify: `server/utils/email-service.ts` (dispatcher import + switch case)

**Interfaces:**
- Consumes: `EmailMessage`/`EmailSendResult` from Task 2.
- Produces: `sendViaMailgun(message: EmailMessage, apiKey: string, domain: string): Promise<EmailSendResult>`, consumed by `dispatchEmail()`.

- [ ] **Step 1: Create the Mailgun adapter**

Create `server/utils/email-providers/mailgun.ts`:

```ts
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
      form.append('attachment', new Blob([attachment.buffer]), attachment.name);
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
```

Note: do not set a `Content-Type` header manually — `$fetch`/native `fetch` sets the correct `multipart/form-data; boundary=...` header automatically when the body is a `FormData` instance.

- [ ] **Step 2: Wire the case into the dispatcher**

In `server/utils/email-service.ts`, add the import:

```ts
import { sendViaMailgun } from './email-providers/mailgun';
```

and add a case to `dispatchEmail()`:

```ts
async function dispatchEmail(config: EmailConfig, message: EmailMessage): Promise<EmailSendResult> {
  switch (config.provider) {
    case 'mailgun':
      return sendViaMailgun(message, config.mailgun.apiKey, config.mailgun.domain);
    case 'mailersend':
    default:
      return sendViaMailerSend(message, config.mailersend.apiKey);
  }
}
```

- [ ] **Step 3: Verify types**

Run: `npx tsc --noEmit`

Expected: no new errors in `server/utils/email-providers/mailgun.ts` or `server/utils/email-service.ts`.

- [ ] **Step 4: Live verification (if credentials are available)**

If the human has provided real `MAILGUN_API_KEY`/`MAILGUN_DOMAIN` values by this point, set `.env`'s `EMAIL_PROVIDER=mailgun` with those credentials filled in, start the dev server, and run one curl check (same enquiry endpoint/payload shape as Task 3 Step 5, new `+tag`). Confirm `"success":true` and that the email arrives. Restore `EMAIL_PROVIDER=mailersend` in `.env` afterward (Mailgun should be available as an option, but MailerSend stays the active default for the rest of this plan's testing). If credentials are not yet available, skip this step and note it as a pending concern in your report.

- [ ] **Step 5: Commit**

```bash
git add server/utils/email-providers/mailgun.ts server/utils/email-service.ts
git commit -m "Add Mailgun email provider adapter"
```

---

### Task 5: SendGrid adapter

**Files:**
- Create: `server/utils/email-providers/sendgrid.ts`
- Modify: `server/utils/email-service.ts` (dispatcher import + switch case)

**Interfaces:**
- Consumes: `EmailMessage`/`EmailSendResult` from Task 2.
- Produces: `sendViaSendGrid(message: EmailMessage, apiKey: string): Promise<EmailSendResult>`, consumed by `dispatchEmail()`.

- [ ] **Step 1: Create the SendGrid adapter**

Create `server/utils/email-providers/sendgrid.ts`:

```ts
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
```

- [ ] **Step 2: Wire the case into the dispatcher**

In `server/utils/email-service.ts`, add the import:

```ts
import { sendViaSendGrid } from './email-providers/sendgrid';
```

and add a case to `dispatchEmail()`:

```ts
async function dispatchEmail(config: EmailConfig, message: EmailMessage): Promise<EmailSendResult> {
  switch (config.provider) {
    case 'mailgun':
      return sendViaMailgun(message, config.mailgun.apiKey, config.mailgun.domain);
    case 'sendgrid':
      return sendViaSendGrid(message, config.sendgrid.apiKey);
    case 'mailersend':
    default:
      return sendViaMailerSend(message, config.mailersend.apiKey);
  }
}
```

- [ ] **Step 3: Verify types**

Run: `npx tsc --noEmit`

Expected: no new errors in `server/utils/email-providers/sendgrid.ts` or `server/utils/email-service.ts`.

- [ ] **Step 4: Live verification (if credentials are available)**

Same procedure as Task 4 Step 4, but with `SENDGRID_API_KEY` and `EMAIL_PROVIDER=sendgrid`. Restore `EMAIL_PROVIDER=mailersend` afterward. If credentials aren't available yet, skip and note as a pending concern.

- [ ] **Step 5: Commit**

```bash
git add server/utils/email-providers/sendgrid.ts server/utils/email-service.ts
git commit -m "Add SendGrid email provider adapter"
```

---

### Task 6: Amazon SES adapter (manual SigV4 signing)

**Files:**
- Create: `server/utils/email-providers/ses.ts`
- Modify: `server/utils/email-service.ts` (dispatcher import + switch case)

**Interfaces:**
- Consumes: `EmailMessage`/`EmailSendResult` from Task 2.
- Produces: `sendViaSes(message: EmailMessage, credentials: {accessKeyId, secretAccessKey, region}): Promise<EmailSendResult>`, consumed by `dispatchEmail()`.

This is the most involved adapter: SES's HTTP API requires AWS Signature V4 request signing (implemented here with Node's built-in `crypto`), and attachments require building a raw MIME message by hand (SES v2's simple `Content.Simple` shape has no attachment support).

- [ ] **Step 1: Create the SES adapter**

Create `server/utils/email-providers/ses.ts`:

```ts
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

/**
 * Builds a raw multipart/mixed MIME message (text + HTML alternative, plus attachments).
 * Required because SES v2's Content.Simple shape has no attachment support.
 * @param message Provider-agnostic email content
 * @returns The full raw MIME message as a string (CRLF line endings)
 */
function buildRawMimeMessage(message: EmailMessage): string {
  const boundary = `mixed-${randomBytes(16).toString('hex')}`;
  const altBoundary = `alt-${randomBytes(16).toString('hex')}`;

  const lines: string[] = [
    `From: ${message.fromName} <${message.fromEmail}>`,
    `To: ${message.to}`,
    `Subject: ${message.subject}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    '',
    `--${altBoundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    message.text,
    '',
    `--${altBoundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    '',
    message.html,
    '',
    `--${altBoundary}--`
  ];

  for (const attachment of message.attachments || []) {
    const base64Content = attachment.buffer.toString('base64');
    const wrapped = base64Content.match(/.{1,76}/g)?.join('\r\n') || base64Content;
    lines.push(
      `--${boundary}`,
      'Content-Type: application/octet-stream',
      'Content-Transfer-Encoding: base64',
      `Content-Disposition: attachment; filename="${attachment.name}"`,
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

  try {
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
```

Important implementation note: `$fetch`'s `body` here is passed as an already-`JSON.stringify`'d **string**, not a plain object — this is deliberate. `ofetch` only re-serializes plain objects; when `body` is already a string it sends it verbatim. This matters because the SigV4 signature is computed as a hash of the exact request body bytes (`sha256Hex(body)` inside `signSesRequest`) — if `$fetch` were to re-serialize the object independently, the bytes it actually sends could differ from what was signed (e.g. different key ordering or whitespace) and AWS would reject the signature. Do not change `body: body` to `body: JSON.parse(body)` or otherwise pass an object here.

- [ ] **Step 2: Wire the case into the dispatcher**

In `server/utils/email-service.ts`, add the import:

```ts
import { sendViaSes } from './email-providers/ses';
```

and add the final case to `dispatchEmail()`:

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

- [ ] **Step 3: Verify types**

Run: `npx tsc --noEmit`

Expected: no new errors in `server/utils/email-providers/ses.ts` or `server/utils/email-service.ts`.

- [ ] **Step 4: Live verification (if credentials are available)**

Same procedure as Task 4 Step 4, but with `AWS_SES_ACCESS_KEY_ID`/`AWS_SES_SECRET_ACCESS_KEY`/`AWS_SES_REGION` and `EMAIL_PROVIDER=ses`. Test both an attachment-free send (enquiry endpoint) and, if time permits, an attachment send (application endpoint with a small test file) to exercise both the `Content.Simple` and `Content.Raw` code paths. Note that a fresh AWS SES account is usually in "sandbox mode," where it can only send to verified recipient addresses — if you hit a sandbox-restriction error, that's an AWS account state issue, not a code bug; report it as such rather than treating it as a blocker. Restore `EMAIL_PROVIDER=mailersend` in `.env` afterward. If credentials aren't available yet, skip and note as a pending concern.

- [ ] **Step 5: Commit**

```bash
git add server/utils/email-providers/ses.ts server/utils/email-service.ts
git commit -m "Add Amazon SES email provider adapter with manual SigV4 signing"
```

---

### Task 7: Final regression pass

**Files:**
- None (verification only — no new file changes expected unless the checks below surface a bug, in which case fix it in the relevant adapter/dispatcher file from Tasks 2-6).

**Interfaces:**
- None — this task verifies the fully-assembled dispatcher and all four adapters together.

- [ ] **Step 1: Confirm the dispatcher switch is complete**

Read `server/utils/email-service.ts`'s `dispatchEmail()` function and confirm it has exactly four cases: `'mailgun'`, `'sendgrid'`, `'ses'`, and `'mailersend'` (as `default` too, per the spec). Confirm `hasEmailCredentials()` has a matching case for each of the four providers.

- [ ] **Step 2: Verify types and build**

Run: `npx tsc --noEmit` — expect no errors related to `EmailConfig`, `EmailMessage`, `EmailSendResult`, `dispatchEmail`, `hasEmailCredentials`, or anything under `server/utils/email-providers/`. Pre-existing unrelated errors (as established in Task 1) are fine.

Run: `npm run build` — expect a successful build with no errors.

- [ ] **Step 3: Full regression check on the default (MailerSend) path**

With `.env`'s `EMAIL_PROVIDER=mailersend` (confirm this is the case — restore it if a prior task's live-verification step left it pointed at another provider), start the dev server (`npm run dev`) and re-run all three form checks (enquiry JSON, contact JSON, application multipart with attachment) exactly as in the original MailerSend integration testing, using fresh `+tag` suffixes:

```bash
curl -X POST http://localhost:3000/api/submit-enquiry \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"tsw603gp+final-enquiry@gmail.com","enquiryType":"course_info","message":"Final regression check"}'

curl -X POST http://localhost:3000/api/submit-contact \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"tsw603gp+final-contact@gmail.com","subject":"Final regression","message":"Final regression check"}'

echo "test attachment contents" > tmp-test-attachment.txt
curl -X POST http://localhost:3000/api/submit-application \
  -F "firstName=Test" \
  -F "lastName=User" \
  -F "email=tsw603gp+final-application@gmail.com" \
  -F "courseSelection=Nail Technology" \
  -F "dateOfBirth=1995-01-01" \
  -F "document=@tmp-test-attachment.txt"
rm tmp-test-attachment.txt
```

Expected: all three return `"success":true`; the admin inbox receives all three notifications with the application one carrying the attachment. Stop the dev server once verified.

- [ ] **Step 4: Report on pending live-verification status**

Summarize, in your report, which providers (Mailgun/SendGrid/SES) were live-tested in Tasks 4-6 versus which are still pending real credentials from the human. This is informational for the human, not a blocker for this task's completion — the code for all four providers must be correct and type-clean regardless of live-test status.

- [ ] **Step 5: Commit (only if Step 1-3 surfaced a fix)**

If no fixes were needed, there is nothing to commit for this task — report DONE noting a clean pass. If a fix was needed, commit it:

```bash
git add server/utils/email-service.ts server/utils/email-providers/
git commit -m "Fix issues found in multi-provider email regression pass"
```
