import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDonationDto } from './dto/create-donation.dto';

@Injectable()
export class DonationsService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, createDonationDto: CreateDonationDto) {
    return this.prisma.donation.create({
      data: {
        tenantId,
        ...createDonationDto,
        amount: createDonationDto.amount,
      },
    });
  }

  async findAll(tenantId: string) {
    const donations = await this.prisma.donation.findMany({
      where: { tenantId },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return { donations };
  }

  async findOne(tenantId: string, id: string) {
    const donation = await this.prisma.donation.findFirst({
      where: { id, tenantId },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    return donation;
  }

  async getSummary(tenantId: string) {
    const donations = await this.prisma.donation.findMany({
      where: { tenantId },
    });

    const total = donations.reduce((sum, d) => sum + Number(d.amount), 0);
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const monthlyTotal = donations
      .filter((d) => d.createdAt >= thisMonth)
      .reduce((sum, d) => sum + Number(d.amount), 0);

    return {
      total,
      monthlyTotal,
      count: donations.length,
      monthlyCount: donations.filter((d) => d.createdAt >= thisMonth).length,
    };
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    await this.prisma.donation.delete({ where: { id } });
    return { message: 'Donation deleted successfully' };
  }
}

