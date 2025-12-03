import { Injectable, NotFoundException, ConflictException, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from '../auth/auth.service';
import { EmailService } from '../common/services/email.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class MembersService {
  private readonly logger = new Logger(MembersService.name);

  constructor(
    private prisma: PrismaService,
    private authService: AuthService,
    private jwtService: JwtService,
    private emailService: EmailService,
    private configService: ConfigService,
  ) {}

  async create(tenantId: string, createMemberDto: CreateMemberDto) {
    // Check if username already exists for this tenant
    const existingUsername = await this.prisma.member.findFirst({
      where: {
        tenantId,
        username: createMemberDto.username,
      },
    });

    if (existingUsername) {
      throw new ConflictException('Username already exists for this tenant');
    }

    // Check if email already exists for this tenant
    const existingEmail = await this.prisma.member.findFirst({
      where: {
        tenantId,
        email: createMemberDto.email,
      },
    });

    if (existingEmail) {
      throw new ConflictException('Email already exists for this tenant');
    }

    // Hash password if provided
    const dataToCreate: any = {
      tenantId,
      username: createMemberDto.username,
      email: createMemberDto.email,
      name: createMemberDto.name,
      phone: createMemberDto.phone,
      role: createMemberDto.role || 'member',
      status: createMemberDto.status || 'Active',
    };

    if (createMemberDto.password) {
      dataToCreate.password = await this.authService.hashPassword(createMemberDto.password);
    }

    return this.prisma.member.create({
      data: dataToCreate,
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        lastLogin: true,
      },
    });
  }

  async findAll(tenantId: string, status?: string) {
    const where: any = { tenantId };
    if (status) {
      where.status = status;
    }

    const members = await this.prisma.member.findMany({
      where,
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        lastLogin: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return { members };
  }

  async findOne(tenantId: string, id: string) {
    const member = await this.prisma.member.findFirst({
      where: { id, tenantId },
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        lastLogin: true,
      },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    return member;
  }

  async update(tenantId: string, id: string, updateData: Partial<CreateMemberDto>) {
    await this.findOne(tenantId, id);

    // If password is being updated, hash it
    const dataToUpdate: any = { ...updateData };
    if (updateData.password) {
      dataToUpdate.password = await this.authService.hashPassword(updateData.password);
    }

    // Check for username conflicts
    if (updateData.username) {
      const existingUsername = await this.prisma.member.findFirst({
        where: {
          tenantId,
          username: updateData.username,
          NOT: { id },
        },
      });

      if (existingUsername) {
        throw new ConflictException('Username already exists for this tenant');
      }
    }

    // Check for email conflicts
    if (updateData.email) {
      const existingEmail = await this.prisma.member.findFirst({
        where: {
          tenantId,
          email: updateData.email,
          NOT: { id },
        },
      });

      if (existingEmail) {
        throw new ConflictException('Email already exists for this tenant');
      }
    }

    return this.prisma.member.update({
      where: { id },
      data: dataToUpdate,
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        lastLogin: true,
      },
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    await this.prisma.member.delete({ where: { id } });
    return { message: 'Member deleted successfully' };
  }

  async login(tenantId: string, username: string, password: string) {
    // Find member by username OR email and tenant
    // Allow login with either username or email
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username);
    
    const member = await this.prisma.member.findFirst({
      where: {
        tenantId,
        status: 'Active', // Only allow active members to login
        ...(isEmail
          ? { email: username } // If it's an email, search by email
          : { username }), // Otherwise search by username
      },
    });

    if (!member) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if member has a password set
    if (!member.password) {
      throw new UnauthorizedException('Password not set. Please contact administrator.');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, member.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Update last login
    await this.prisma.member.update({
      where: { id: member.id },
      data: { lastLogin: new Date() },
    });

    // Generate JWT token
    const payload = {
      memberId: member.id,
      username: member.username,
      tenantId: tenantId,
      role: member.role,
    };
    const token = this.jwtService.sign(payload);

    return {
      access_token: token,
      member: {
        id: member.id,
        username: member.username,
        email: member.email,
        name: member.name,
        phone: member.phone,
        role: member.role,
        status: member.status,
      },
    };
  }

  async forgotPassword(tenantId: string, forgotPasswordDto: ForgotPasswordDto) {
    // Find member by email and tenant
    const member = await this.prisma.member.findFirst({
      where: {
        tenantId,
        email: forgotPasswordDto.email,
        status: 'Active',
      },
    });

    // Don't reveal if email exists or not (security best practice)
    if (!member) {
      // Return success even if member doesn't exist to prevent email enumeration
      return {
        message: 'If an account with that email exists, a password reset link has been sent.',
      };
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date();
    resetTokenExpiry.setHours(resetTokenExpiry.getHours() + 1); // Token expires in 1 hour

    // Save reset token to database
    await this.prisma.member.update({
      where: { id: member.id },
      data: {
        resetToken,
        resetTokenExpiry,
      },
    });

    // Generate reset link for mobile app
    // Format: masjidapp://reset-password?token=RESET_TOKEN
    // This deep link will open the mobile app's reset password screen
    const mobileAppScheme = this.configService.get<string>('MOBILE_APP_SCHEME') || 'masjidapp';
    const resetLink = `${mobileAppScheme}://reset-password?token=${resetToken}`;
    
    // Also create a web fallback link (if you have a web reset page)
    const webBaseUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3001';
    const webResetLink = `${webBaseUrl}/reset-password?token=${resetToken}`;

    // Send email with reset link
    this.logger.log(`📧 Sending password reset email to ${member.email}...`);
    const emailSent = await this.emailService.sendPasswordResetEmail(
      member.email,
      resetToken,
      resetLink, // Primary link for mobile app
      webResetLink, // Web fallback link
    );

    if (!emailSent) {
      // If email fails, log the token for development/testing
      this.logger.warn('⚠️ Email not sent. Token logged below for manual use:');
      this.logger.warn(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      this.logger.warn(`📧 Email: ${member.email}`);
      this.logger.warn(`🔑 Reset Token: ${resetToken}`);
      this.logger.warn(`📱 Mobile App Link: ${resetLink}`);
      this.logger.warn(`🌐 Web Link: ${webResetLink}`);
      this.logger.warn(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      this.logger.warn('💡 Configure SMTP in .env to receive emails automatically');
    } else {
      this.logger.log(`✅ Password reset email sent successfully to ${member.email}`);
    }
    
    return {
      message: 'If an account with that email exists, a password reset link has been sent.',
      // Only return token in development if email service is not configured
      ...(process.env.NODE_ENV !== 'production' && !emailSent && { resetToken }),
    };
  }

  async resetPassword(tenantId: string, resetPasswordDto: ResetPasswordDto) {
    // Find member by reset token
    const member = await this.prisma.member.findFirst({
      where: {
        tenantId,
        resetToken: resetPasswordDto.token,
        resetTokenExpiry: {
          gt: new Date(), // Token must not be expired
        },
        status: 'Active',
      },
    });

    if (!member) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Hash new password
    const hashedPassword = await this.authService.hashPassword(resetPasswordDto.newPassword);

    // Update password and clear reset token
    await this.prisma.member.update({
      where: { id: member.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return {
      message: 'Password has been reset successfully',
    };
  }

  async savePushToken(tenantId: string, memberId: string, pushToken: string) {
    // Verify member exists and belongs to tenant
    const member = await this.findOne(tenantId, memberId);

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    this.logger.log(`📱 Saving push token for member ${memberId}...`);

    // Update push token
    const updatedMember = await this.prisma.member.update({
      where: { id: memberId },
      data: {
        pushToken,
      },
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        lastLogin: true,
      },
    });

    this.logger.log(`✅ Push token saved successfully for member ${memberId}`);

    return {
      message: 'Push token saved successfully',
      member: updatedMember,
    };
  }
}

