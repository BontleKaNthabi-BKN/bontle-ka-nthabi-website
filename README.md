# Beauty Academy Nuxt 4 Website

This is a Nuxt 4 website for the Beauty Academy that allows students to submit application forms and general enquiries. The system validates inputs, sends notifications via email, and stores submissions in Google Drive using OAuth 2.0 authentication.

## Features

- Student application form with file upload capability
- General enquiry form
- Form validation and duplicate detection
- Email notifications
- Google Drive integration for storing submissions
- Responsive design for mobile and desktop

## Tech Stack

- Nuxt 4.1.3
- Vue 3.5+
- TypeScript 5.0+
- TailwindCSS
- Nitro (server engine)
- Google Drive API
- MailerSend, Mailgun, SendGrid, or Amazon SES for email (selectable via `EMAIL_PROVIDER`)

## Setup

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Create a `.env` file with the following environment variables:
   ```env
   GOOGLE_DRIVE_CLIENT_ID=your_google_drive_client_id
   GOOGLE_DRIVE_CLIENT_SECRET=your_google_drive_client_secret
   GOOGLE_DRIVE_REDIRECT_URI=your_redirect_uri

   # EMAIL_PROVIDER selects which provider sends: mailersend (default), mailgun, sendgrid, or ses.
   # Only the selected provider's credentials need real values.
   EMAIL_PROVIDER=mailersend
   EMAIL_FROM_EMAIL=noreply@bknbeautyacademy.co.za
   EMAIL_FROM_NAME=Beauty Academy

   MAILERSEND_API_KEY=your-mailersend-api-key-here

   MAILGUN_API_KEY=your-mailgun-api-key-here
   MAILGUN_DOMAIN=mg.your-domain.com

   SENDGRID_API_KEY=your-sendgrid-api-key-here

   AWS_SES_ACCESS_KEY_ID=your-aws-access-key-id
   AWS_SES_SECRET_ACCESS_KEY=your-aws-secret-access-key
   AWS_SES_REGION=us-east-1
   ```

   See `.env.example` for the full list of variables (including reCAPTCHA and Google Drive settings) and notes on using `NUXT_`-prefixed overrides for secrets injected at deploy/run time.

3. Run the development server:
   ```bash
   npm run dev
   ```

The application will be available at http://localhost:3000

## API Endpoints

- `POST /api/submit-application` - Submit a student application
- `POST /api/submit-enquiry` - Submit an enquiry
- `POST /api/verify-email` - Verify an email address
- `GET /api/[submissionId]` - Get submission status
- `POST /api/upload` - Upload supporting documents

## Environment Variables

The application requires the following environment variables to be set:

- `GOOGLE_DRIVE_*` - Google Drive API credentials for OAuth 2.0
- `EMAIL_PROVIDER` - Selects the active email provider: `mailersend` (default), `mailgun`, `sendgrid`, or `ses`
- `EMAIL_FROM_EMAIL` / `EMAIL_FROM_NAME` - From address and display name used for all outgoing email, regardless of provider
- `MAILERSEND_API_KEY` - MailerSend API configuration for sending email notifications
- `MAILGUN_API_KEY` / `MAILGUN_DOMAIN` - Mailgun API configuration
- `SENDGRID_API_KEY` - SendGrid API configuration
- `AWS_SES_ACCESS_KEY_ID` / `AWS_SES_SECRET_ACCESS_KEY` / `AWS_SES_REGION` - Amazon SES v2 API configuration

Only the credentials for the provider selected by `EMAIL_PROVIDER` need real values; the others can be left blank.

## Project Structure

```
app/
├── assets/
│   └── css/
│       └── main.css
├── components/
│   ├── forms/
│   │   ├── StudentApplicationForm.vue
│   │   ├── EnquiryForm.vue
│   │   ├── FileUpload.vue
│   │   └── FormConfirmation.vue
│   └── ui/
├── pages/
│   ├── index.vue
│   ├── application.vue
│   └── enquiry.vue
├── server/
│   ├── api/
│   ├── middleware/
│   └── utils/
├── types/
└── composables/
```

## Security

- OAuth 2.0 authentication for Google Drive integration
- Form validation to prevent malicious input
- Duplicate submission detection
- Secure email transmission

## License

This project is proprietary to Beauty Academy.