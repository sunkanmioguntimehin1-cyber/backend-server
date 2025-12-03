import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePrayerTimeDto } from './dto/create-prayer-time.dto';

@Injectable()
export class PrayerTimesService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, createPrayerTimeDto: CreatePrayerTimeDto) {
    const { name, adhan, iqamah, date } = createPrayerTimeDto;
    // Normalize date to start of day for comparison
    const prayerDate = date ? new Date(date) : new Date();
    const targetDate = new Date(prayerDate);
    targetDate.setHours(0, 0, 0, 0);

    // First, try to find existing prayer time for today with same name
    const existing = await this.prisma.prayerTime.findFirst({
      where: {
        tenantId,
        name,
        date: {
          gte: targetDate,
          lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000), // Next day
        },
      },
    });

    if (existing) {
      // Update existing instead of creating duplicate
      return this.prisma.prayerTime.update({
        where: { id: existing.id },
        data: {
          adhan,
          iqamah,
          date: targetDate, // Ensure date is normalized
        },
      });
    }

    // Use upsert to handle race conditions and ensure uniqueness
    try {
      const prayerTime = await this.prisma.prayerTime.create({
        data: {
          tenantId,
          name,
          adhan,
          iqamah,
          date: targetDate,
        },
      });
      return prayerTime;
    } catch (error: any) {
      // If unique constraint violation, find and update existing
      if (error.code === 'P2002') {
        const existing = await this.prisma.prayerTime.findFirst({
          where: {
            tenantId,
            name,
            date: {
              gte: targetDate,
              lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000),
            },
          },
        });
        
        if (existing) {
          return this.prisma.prayerTime.update({
            where: { id: existing.id },
            data: {
              adhan,
              iqamah,
              date: targetDate,
            },
          });
        }
      }
      throw error;
    }
  }

  async findAll(tenantId: string) {
    const prayerTimes = await this.prisma.prayerTime.findMany({
      where: {
        tenantId,
      },
      orderBy: {
        date: 'desc',
      },
    });

    // Deduplicate: keep only the most recent entry for each prayer name per date
    const uniqueMap = new Map<string, any>();
    prayerTimes.forEach((pt) => {
      const dateKey = new Date(pt.date).toISOString().split('T')[0]; // YYYY-MM-DD
      const key = `${pt.name}-${dateKey}`;
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, pt);
      } else {
        const existing = uniqueMap.get(key);
        // Keep the one with later createdAt or id (more recent)
        if (new Date(pt.createdAt) > new Date(existing.createdAt)) {
          uniqueMap.set(key, pt);
        }
      }
    });

    return {
      prayerTimes: Array.from(uniqueMap.values()),
    };
  }

  async findToday(tenantId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const prayerTimes = await this.prisma.prayerTime.findMany({
      where: {
        tenantId,
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
      orderBy: {
        createdAt: 'desc', // Most recent first
      },
    });

    // Deduplicate: keep only the most recent entry for each prayer name
    const uniqueMap = new Map<string, any>();
    prayerTimes.forEach((pt) => {
      if (!uniqueMap.has(pt.name)) {
        uniqueMap.set(pt.name, pt);
      } else {
        const existing = uniqueMap.get(pt.name);
        // Keep the one with later createdAt
        if (new Date(pt.createdAt) > new Date(existing.createdAt)) {
          uniqueMap.set(pt.name, pt);
        }
      }
    });

    // Sort by prayer order
    const prayerOrder = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const sorted = Array.from(uniqueMap.values()).sort((a, b) => {
      return prayerOrder.indexOf(a.name) - prayerOrder.indexOf(b.name);
    });

    return {
      prayerTimes: sorted,
    };
  }

  async findOne(tenantId: string, id: string) {
    const prayerTime = await this.prisma.prayerTime.findFirst({
      where: {
        id,
        tenantId,
      },
    });

    if (!prayerTime) {
      throw new NotFoundException('Prayer time not found');
    }

    return prayerTime;
  }

  async update(tenantId: string, id: string, updateData: Partial<CreatePrayerTimeDto>) {
    const prayerTime = await this.findOne(tenantId, id);

    const updatePayload: any = { ...updateData };
    if (updateData.date) {
      updatePayload.date = new Date(updateData.date);
    }

    return this.prisma.prayerTime.update({
      where: { id: prayerTime.id },
      data: updatePayload,
    });
  }

  async remove(tenantId: string, id: string) {
    const prayerTime = await this.findOne(tenantId, id);

    await this.prisma.prayerTime.delete({
      where: { id: prayerTime.id },
    });

    return { message: 'Prayer time deleted successfully' };
  }
}

