import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PushNotificationService } from '../common/services/push-notification.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';

@Injectable()
export class AnnouncementsService {
  private readonly logger = new Logger(AnnouncementsService.name);

  constructor(
    private prisma: PrismaService,
    private pushNotificationService: PushNotificationService,
  ) {}

  async create(tenantId: string, createAnnouncementDto: CreateAnnouncementDto) {
    const announcement = await this.prisma.announcement.create({
      data: {
        tenantId,
        ...createAnnouncementDto,
      },
    });

    await this.sendAnnouncementNotification(tenantId, announcement);

    return announcement;
  }

  private async sendAnnouncementNotification(
    tenantId: string,
    announcement: any,
  ): Promise<void> {
    try {
      const members = await this.prisma.member.findMany({
        where: {
          tenantId,
          status: 'Active',
          pushToken: {
            not: null,
          },
        },
        select: {
          pushToken: true,
        },
      });

      const pushTokens = members
        .map((member) => member.pushToken)
        .filter((token) => token !== null) as string[];

      if (pushTokens.length === 0) {
        this.logger.warn(
          `⚠️ No active members with push tokens to notify for announcement "${announcement.title}"`,
        );
        return;
      }

      this.logger.log(
        `📬 Sending announcement notification to ${pushTokens.length} member(s)...`,
      );

      await this.pushNotificationService.sendPushNotification(pushTokens, {
        title: announcement.title,
        body: announcement.content,
        data: {
          announcementId: announcement.id,
          type: 'announcement',
        },
      });
    } catch (error: any) {
      this.logger.error(
        `❌ Failed to send announcement notification: ${error.message}`,
      );
    }
  }

  async findAll(tenantId: string, status?: string) {
    const where: any = { tenantId };
    if (status) {
      where.status = status;
    }

    const announcements = await this.prisma.announcement.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return { announcements };
  }

  async findOne(tenantId: string, id: string) {
    const announcement = await this.prisma.announcement.findFirst({
      where: { id, tenantId },
    });

    if (!announcement) {
      throw new NotFoundException('Announcement not found');
    }

    return announcement;
  }

  async update(tenantId: string, id: string, updateData: Partial<CreateAnnouncementDto>) {
    await this.findOne(tenantId, id);
    return this.prisma.announcement.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    await this.prisma.announcement.delete({ where: { id } });
    return { message: 'Announcement deleted successfully' };
  }
}

