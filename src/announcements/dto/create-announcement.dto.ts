import { IsString, IsNotEmpty, IsIn, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAnnouncementDto {
  @ApiProperty({ description: 'Announcement title', example: 'Friday Prayer Reminder' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Announcement content', example: 'Please join us for Friday prayer at 1:15 PM' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ description: 'Announcement image URL or base64 data URL', required: false })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({ description: 'Announcement status', example: 'Active', enum: ['Active', 'Inactive'] })
  @IsString()
  @IsIn(['Active', 'Inactive'])
  status: string;
}

