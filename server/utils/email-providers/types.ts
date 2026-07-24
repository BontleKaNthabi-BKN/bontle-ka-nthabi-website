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
