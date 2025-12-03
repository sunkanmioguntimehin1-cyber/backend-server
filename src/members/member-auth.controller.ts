import { Controller, Post, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { MembersService } from './members.service';
import { ApiKeyGuard } from '../auth/guards/api-key.guard';
import { TenantId } from '../auth/decorators/tenant.decorator';
import { MemberLoginDto } from './dto/member-login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@ApiTags('Members')
@Controller('members')
@ApiHeader({ name: 'x-api-key', description: 'API Key for tenant identification' })
export class MemberAuthController {
  constructor(
    private readonly membersService: MembersService,
  ) {}

  @Post('login')
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Member login' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginDto: MemberLoginDto, @TenantId() tenantId: string) {
    return this.membersService.login(tenantId, loginDto.username, loginDto.password);
  }

  @Post('forgot-password')
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password reset' })
  @ApiResponse({ status: 200, description: 'Password reset email sent (if account exists)' })
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto, @TenantId() tenantId: string) {
    return this.membersService.forgotPassword(tenantId, forgotPasswordDto);
  }

  @Post('reset-password')
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password with token' })
  @ApiResponse({ status: 200, description: 'Password reset successfully' })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto, @TenantId() tenantId: string) {
    return this.membersService.resetPassword(tenantId, resetPasswordDto);
  }
}

