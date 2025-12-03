import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMasjidEventDto } from './dto/create-masjid-event.dto';
import { QueryMasjidEventsDto } from './dto/query-masjid-events.dto';

@Injectable()
export class MasjidEventsService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, createMasjidEventDto: CreateMasjidEventDto) {
    try {
      const { title, description, imageUrl, date, attendees, status } = createMasjidEventDto;
      
      // Validate date
      if (!date) {
        throw new BadRequestException('Date is required');
      }
      
      const eventDate = new Date(date);
      if (isNaN(eventDate.getTime())) {
        throw new BadRequestException('Invalid date format');
      }
      
      // Validate status
      const validStatuses = ['Upcoming', 'Completed', 'Cancelled'];
      if (status && !validStatuses.includes(status)) {
        throw new BadRequestException(`Status must be one of: ${validStatuses.join(', ')}`);
      }
      
      // Normalize date to start of day for comparison
      const normalizedDate = new Date(eventDate);
      normalizedDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(normalizedDate);
      nextDay.setDate(nextDay.getDate() + 1);

      // Check for duplicate event (same title and date)
      const existingEvent = await this.prisma.masjidEvent.findFirst({
        where: {
          tenantId,
          title,
          date: {
            gte: normalizedDate,
            lt: nextDay,
          },
        },
      });

      if (existingEvent) {
        // Update existing event instead of creating duplicate
        return this.prisma.masjidEvent.update({
          where: { id: existingEvent.id },
          data: {
            description,
            imageUrl,
            date: eventDate,
            attendees: attendees !== undefined ? attendees : existingEvent.attendees,
            status: status || existingEvent.status,
          },
        });
      }

      const event = await this.prisma.masjidEvent.create({
        data: {
          tenantId,
          title,
          description: description || null,
          imageUrl: imageUrl || null,
          date: eventDate,
          attendees: attendees || 0,
          status: status || 'Upcoming',
        },
      });

      return event;
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error creating event:', error);
      throw new BadRequestException(`Failed to create event: ${error.message}`);
    }
  }

  async findAll(tenantId: string, query: QueryMasjidEventsDto = {}) {
    try {
      if (!tenantId) {
        throw new BadRequestException('Tenant ID is required');
      }

      const { status, search, startDate, endDate } = query || {};

      const where: any = {
        tenantId,
      };

      if (status) {
        where.status = status;
      }

      if (search && search.trim()) {
        // Use case-insensitive search
        where.title = {
          contains: search.trim(),
          mode: 'insensitive' as any,
        };
      }

      if (startDate || endDate) {
        where.date = {};
        if (startDate) {
          const start = new Date(startDate);
          if (!isNaN(start.getTime())) {
            where.date.gte = start;
          }
        }
        if (endDate) {
          const end = new Date(endDate);
          if (!isNaN(end.getTime())) {
            where.date.lte = end;
          }
        }
      }

      const events = await this.prisma.masjidEvent.findMany({
        where,
        orderBy: {
          date: 'desc',
        },
      });

      return {
        events: events || [],
      };
    } catch (error) {
      console.error('Error fetching events:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        tenantId,
        query,
      });
      throw new BadRequestException(`Failed to fetch events: ${error.message}`);
    }
  }

  async findOne(tenantId: string, id: string) {
    const event = await this.prisma.masjidEvent.findFirst({
      where: {
        id,
        tenantId,
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }

  async update(tenantId: string, id: string, updateData: Partial<CreateMasjidEventDto>) {
    const event = await this.findOne(tenantId, id);

    const updatePayload: any = { ...updateData };
    if (updateData.date) {
      updatePayload.date = new Date(updateData.date);
    }

    return this.prisma.masjidEvent.update({
      where: { id: event.id },
      data: updatePayload,
    });
  }

  async remove(tenantId: string, id: string) {
    const event = await this.findOne(tenantId, id);

    await this.prisma.masjidEvent.delete({
      where: { id: event.id },
    });

    return { message: 'Event deleted successfully' };
  }
}

