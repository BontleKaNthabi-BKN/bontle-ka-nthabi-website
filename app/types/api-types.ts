// API type definitions for the beauty academy website

export interface GoogleDriveConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  refreshToken?: string;
}

export interface EmailConfig {
  provider: 'mailersend' | 'mailgun' | 'sendgrid' | 'ses';
  fromEmail: string;
  fromName: string;
  mailersend: { apiKey: string };
  mailgun: { apiKey: string; domain: string };
  sendgrid: { apiKey: string };
  ses: { accessKeyId: string; secretAccessKey: string; region: string };
}

export interface FormSubmissionResult {
  success: boolean;
  submissionId: string;
  emailSent: boolean;
  driveStored: boolean;
  errors?: string[];
}