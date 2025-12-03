import { IsString, IsOptional, IsIn, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class QueryMasjidEventsDto {
  @ApiProperty({ description: 'Filter by status', required: false, enum: ['Upcoming', 'Completed', 'Cancelled'] })
  @IsString()
  @IsOptional()
  @IsIn(['Upcoming', 'Completed', 'Cancelled'])
  status?: string;

  @ApiProperty({ description: 'Search by title', required: false })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiProperty({ description: 'Start date filter', required: false })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiProperty({ description: 'End date filter', required: false })
  @IsDateString()
  @IsOptional()
  endDate?: string;
}

