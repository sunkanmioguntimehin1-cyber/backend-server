import { IsString, IsNotEmpty, IsNumber, Min, IsDecimal } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDonationDto {
  @ApiProperty({ description: 'Donor name', example: 'Ahmed Al-Farsi' })
  @IsString()
  @IsNotEmpty()
  donorName: string;

  @ApiProperty({ description: 'Donation amount', example: 500.00 })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiProperty({ description: 'Donation purpose', example: 'General Fund' })
  @IsString()
  @IsNotEmpty()
  purpose: string;
}

