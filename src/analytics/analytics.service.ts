import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AnalyticsQueryDto } from './dto/analytics-query.dto';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getSummary(tenantId: string, query: AnalyticsQueryDto) {
    const { startDate, endDate } = query;

    const where: any = { tenantId };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate);
      }
    }

    // Get counts
    const [totalMembers, activeMembers, totalEvents, upcomingEvents, activeAnnouncements, donations] = await Promise.all([
      this.prisma.member.count({ where: { tenantId } }),
      this.prisma.member.count({ where: { tenantId, status: 'Active' } }),
      this.prisma.masjidEvent.count({ where: { tenantId, ...(where.createdAt ? { createdAt: where.createdAt } : {}) } }),
      this.prisma.masjidEvent.count({ where: { tenantId, status: 'Upcoming' } }),
      this.prisma.announcement.count({ where: { tenantId, status: 'Active' } }),
      this.prisma.donation.findMany({ where: { tenantId, ...(where.createdAt ? { createdAt: where.createdAt } : {}) } }),
    ]);

    // Calculate donation totals
    const totalDonations = donations.reduce((sum, d) => sum + Number(d.amount), 0);
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const monthlyDonations = donations
      .filter((d) => d.createdAt >= thisMonth)
      .reduce((sum, d) => sum + Number(d.amount), 0);

    return {
      totalMembers,
      activeMembers,
      totalEvents,
      upcomingEvents,
      activeAnnouncements,
      totalDonations,
      monthlyDonations,
      donationCount: donations.length,
    };
  }
}
