import { IsString, IsNotEmpty, IsDateString, IsOptional, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePrayerTimeDto {
  @ApiProperty({ description: 'Prayer name', example: 'Fajr', enum: ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] })
  @IsString()
  @IsNotEmpty()
  @IsIn(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'])
  name: string;

  @ApiProperty({ description: 'Adhan time', example: '5:30 AM' })
  @IsString()
  @IsNotEmpty()
  adhan: string;

  @ApiProperty({ description: 'Iqamah time', example: '5:45 AM' })
  @IsString()
  @IsNotEmpty()
  iqamah: string;

  @ApiProperty({ description: 'Date for prayer time', example: '2024-12-01T00:00:00Z', required: false })
  @IsDateString()
  @IsOptional()
  date?: string;
}

