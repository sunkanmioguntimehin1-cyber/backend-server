import { Module } from '@nestjs/common';
import { MasjidEventsController } from './masjid-events.controller';
import { MasjidEventsService } from './masjid-events.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [MasjidEventsController],
  providers: [MasjidEventsService],
})
export class MasjidEventsModule {}

