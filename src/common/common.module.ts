import { Module, Global } from '@nestjs/common';
import { EmailService } from './services/email.service';
import { EmailTestController } from './services/email-test.controller';
import { AuthModule } from '../auth/auth.module';

@Global()
@Module({
  imports: [AuthModule],
  controllers: [EmailTestController],
  providers: [EmailService],
  exports: [EmailService],
})
export class CommonModule {}

