import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SavePushTokenDto {
  @ApiProperty({ description: 'Expo push token', example: 'ExponentPushToken[...]' })
  @IsString()
  @IsNotEmpty()
  pushToken: string;
}
