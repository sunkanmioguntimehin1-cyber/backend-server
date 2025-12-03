import { Controller, Post, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { EmailService } from './email.service';
import { ApiKeyGuard } from '../../auth/guards/api-key.guard';

class TestEmailDto {
  to: string;
  subject?: string;
}

@ApiTags('Email')
@Controller('email')
@ApiHeader({ name: 'x-api-key', description: 'API Key for tenant identification' })
export class EmailTestController {
  constructor(private readonly emailService: EmailService) {}

  @Post('test')
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Test email sending (development only)' })
  @ApiResponse({ status: 200, description: 'Test email sent' })
  async testEmail(@Body() testEmailDto: TestEmailDto) {
    const subject = testEmailDto.subject || 'Test Email - Makkah Masjid App';
    const html = `
      <h1>Test Email</h1>
      <p>This is a test email from Makkah Masjid App.</p>
      <p>If you received this, email configuration is working correctly!</p>
      <p>Sent at: ${new Date().toISOString()}</p>
    `;

    const sent = await this.emailService.sendEmail({
      to: testEmailDto.to,
      subject,
      html,
    });

    return {
      success: sent,
      message: sent
        ? 'Test email sent successfully. Check your inbox.'
        : 'Email not sent. Check backend logs for details. Make sure SMTP is configured in .env',
      to: testEmailDto.to,
    };
  }
}

