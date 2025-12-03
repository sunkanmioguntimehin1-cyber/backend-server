import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private configService: ConfigService) {
    // Initialize email transporter
    const smtpUser = this.configService.get<string>('SMTP_USER');
    const smtpPass = this.configService.get<string>('SMTP_PASS');
    const smtpHost = this.configService.get<string>('SMTP_HOST') || 'smtp.gmail.com';
    const smtpPort = parseInt(this.configService.get<string>('SMTP_PORT') || '587');
    
    const emailConfig = {
      host: smtpHost,
      port: smtpPort,
      secure: this.configService.get<string>('SMTP_SECURE') === 'true', // true for 465, false for other ports
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    };

    // Only create transporter if credentials are provided
    if (smtpUser && smtpPass) {
      try {
        this.transporter = nodemailer.createTransport(emailConfig);
        this.logger.log(`✅ Email service initialized with ${smtpHost}:${smtpPort}`);
        this.logger.log(`📧 Email will be sent from: ${smtpUser}`);
      } catch (error) {
        this.logger.error('Failed to initialize email transporter:', error);
        this.transporter = null;
      }
    } else {
      this.logger.warn('⚠️ Email service NOT configured - SMTP credentials missing');
      this.logger.warn('📝 To enable email, add to .env file:');
      this.logger.warn('   SMTP_USER=your-email@gmail.com');
      this.logger.warn('   SMTP_PASS=your-app-password');
      this.logger.warn('   SMTP_HOST=smtp.gmail.com (optional)');
      this.logger.warn('   SMTP_PORT=587 (optional)');
      this.logger.warn('📧 Emails will NOT be sent. Reset tokens will be logged to console instead.');
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      // If transporter is not configured, log and return false
      if (!this.transporter) {
        this.logger.warn(`❌ Email NOT sent to ${options.to}: Email service not configured`);
        this.logger.warn(`📧 Would have sent email with subject: ${options.subject}`);
        this.logger.warn('💡 Configure SMTP credentials in .env to enable email sending');
        return false;
      }

      const fromEmail = this.configService.get<string>('SMTP_FROM') || this.configService.get<string>('SMTP_USER');
      const mailOptions = {
        from: fromEmail,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || this.stripHtml(options.html),
      };

      this.logger.log(`📤 Attempting to send email to ${options.to}...`);
      this.logger.debug(`From: ${fromEmail}, Subject: ${options.subject}`);
      
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(`✅ Email sent successfully to ${options.to}`);
      this.logger.log(`📧 Message ID: ${info.messageId}`);
      this.logger.log(`📬 Response: ${info.response}`);
      return true;
    } catch (error: any) {
      this.logger.error(`❌ Failed to send email to ${options.to}`);
      this.logger.error(`Error: ${error.message}`);
      if (error.code) {
        this.logger.error(`Error code: ${error.code}`);
      }
      if (error.response) {
        this.logger.error(`SMTP Response: ${error.response}`);
      }
      if (error.responseCode) {
        this.logger.error(`Response Code: ${error.responseCode}`);
      }
      this.logger.error('Full error:', error);
      return false;
    }
  }

  async sendPasswordResetEmail(email: string, resetToken: string, resetLink: string, webResetLink?: string): Promise<boolean> {
    const subject = 'Reset Your Password - Makkah Masjid App';
    const html = this.getPasswordResetEmailTemplate(resetLink, resetToken, webResetLink);
    const text = `Reset your password by clicking this link: ${resetLink}\n\nOr use this token: ${resetToken}\n\nThis link will expire in 1 hour.`;

    return this.sendEmail({
      to: email,
      subject,
      html,
      text,
    });
  }

  private getPasswordResetEmailTemplate(resetLink: string, resetToken: string, webResetLink?: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background-color: #2d8659; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="margin: 0; font-size: 28px;">Makkah Masjid App</h1>
    <p style="margin: 10px 0 0 0; font-size: 16px;">Password Reset Request</p>
  </div>
  
  <div style="background-color: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0; border-top: none;">
    <h2 style="color: #2d8659; margin-top: 0;">Reset Your Password</h2>
    
    <p>You have requested to reset your password for your Makkah Masjid App account.</p>
    
    <p>Click the button below to reset your password:</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${resetLink}" 
         style="background-color: #2d8659; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold; font-size: 16px;">
        Reset Password
      </a>
    </div>
    
    <p style="font-size: 14px; color: #666;">Or copy and paste this link into your browser:</p>
    <p style="font-size: 12px; color: #999; word-break: break-all; background-color: #fff; padding: 10px; border-radius: 5px; border: 1px solid #e0e0e0;">
      ${webResetLink || resetLink}
    </p>
    ${webResetLink ? `
    <p style="font-size: 14px; color: #666; margin-top: 20px;">For mobile app, use this link:</p>
    <p style="font-size: 12px; color: #999; word-break: break-all; background-color: #fff; padding: 10px; border-radius: 5px; border: 1px solid #e0e0e0;">
      ${resetLink}
    </p>
    ` : ''}
    
    <div style="margin-top: 30px; padding: 15px; background-color: #fff3cd; border-left: 4px solid #ffc107; border-radius: 5px;">
      <p style="margin: 0; font-size: 14px; color: #856404;">
        <strong>Important:</strong> This link will expire in 1 hour. If you did not request a password reset, please ignore this email.
      </p>
    </div>
    
    <div style="margin-top: 30px; padding: 15px; background-color: #f0f0f0; border-radius: 5px;">
      <p style="margin: 0; font-size: 12px; color: #666;">
        <strong>Alternative Method:</strong> If the link doesn't work, you can use this reset token in the app:<br>
        <code style="background-color: #fff; padding: 5px 10px; border-radius: 3px; font-family: monospace; display: inline-block; margin-top: 5px;">
          ${resetToken}
        </code>
      </p>
    </div>
  </div>
  
  <div style="text-align: center; margin-top: 20px; padding: 20px; color: #999; font-size: 12px;">
    <p>This is an automated email. Please do not reply.</p>
    <p>&copy; ${new Date().getFullYear()} Makkah Masjid App. All rights reserved.</p>
  </div>
</body>
</html>
    `.trim();
  }

  private stripHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .trim();
  }
}

