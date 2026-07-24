// API type definitions for the beauty academy website

export interface GoogleDriveConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  refreshToken?: string;
}

export interface EmailConfig {
  apiKey: string;
  fromEmail: string;
  fromName: string;
}

export interface FormSubmissionResult {
  success: boolean;
  submissionId: string;
  emailSent: boolean;
  driveStored: boolean;
  errors?: string[];
}