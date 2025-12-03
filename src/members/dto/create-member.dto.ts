import { IsString, IsNotEmpty, IsOptional, IsEmail, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMemberDto {
  @ApiProperty({ description: 'Username', example: 'ahmed_hassan' })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ description: 'Member email', example: 'ahmed@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ description: 'Password (optional for existing members)', example: 'password123', required: false })
  @IsString()
  @IsOptional()
  password?: string;

  @ApiProperty({ description: 'Member name', example: 'Ahmed Hassan' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Member phone', example: '+1234567890', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ description: 'Member role', example: 'member', enum: ['member', 'moderator', 'admin'] })
  @IsString()
  @IsIn(['member', 'moderator', 'admin'])
  @IsOptional()
  role?: string;

  @ApiProperty({ description: 'Member status', example: 'Active', enum: ['Active', 'Inactive'] })
  @IsString()
  @IsIn(['Active', 'Inactive'])
  @IsOptional()
  status?: string;
}

