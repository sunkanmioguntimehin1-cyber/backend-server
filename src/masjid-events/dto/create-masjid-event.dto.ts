import { IsString, IsNotEmpty, IsOptional, IsDateString, IsInt, Min, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMasjidEventDto {
  @ApiProperty({ description: 'Event title', example: 'Friday Khutbah' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Event description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Event image URL or base64 data URL', required: false })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({ description: 'Event date', example: '2024-12-01T12:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({ description: 'Number of attendees', example: 450, required: false })
  @IsInt()
  @Min(0)
  @IsOptional()
  attendees?: number;

  @ApiProperty({ description: 'Event status', example: 'Upcoming', enum: ['Upcoming', 'Completed', 'Cancelled'] })
  @IsString()
  @IsIn(['Upcoming', 'Completed', 'Cancelled'])
  status: string;
}

