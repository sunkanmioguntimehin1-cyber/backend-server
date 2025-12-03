import { IsString, IsNotEmpty, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AnalyticsQueryDto {
  @ApiProperty({ description: 'Start date (ISO string)', example: '2024-12-01T00:00:00Z', required: false })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiProperty({ description: 'End date (ISO string)', example: '2024-12-31T23:59:59Z', required: false })
  @IsDateString()
  @IsOptional()
  endDate?: string;
}
