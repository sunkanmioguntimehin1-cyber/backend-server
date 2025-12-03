import { Controller, Get, Post, Body, Param, Delete, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiParam } from '@nestjs/swagger';
import { DonationsService } from './donations.service';
import { CreateDonationDto } from './dto/create-donation.dto';
import { ApiKeyGuard } from '../auth/guards/api-key.guard';
import { TenantId } from '../auth/decorators/tenant.decorator';

@ApiTags('Donations')
@Controller('donations')
@UseGuards(ApiKeyGuard)
@ApiHeader({ name: 'x-api-key', description: 'API Key for authentication' })
export class DonationsController {
  constructor(private readonly donationsService: DonationsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create donation' })
  @ApiResponse({ status: 201, description: 'Donation created successfully' })
  async create(@Body() createDonationDto: CreateDonationDto, @TenantId() tenantId: string) {
    return this.donationsService.create(tenantId, createDonationDto);
  }

  @Get()
  @ApiOperation({ summary: 'List donations' })
  @ApiResponse({ status: 200, description: 'Donations retrieved successfully' })
  async findAll(@TenantId() tenantId: string) {
    return this.donationsService.findAll(tenantId);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get donation summary' })
  @ApiResponse({ status: 200, description: 'Donation summary retrieved successfully' })
  async getSummary(@TenantId() tenantId: string) {
    return this.donationsService.getSummary(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get donation by ID' })
  @ApiParam({ name: 'id', description: 'Donation ID' })
  @ApiResponse({ status: 200, description: 'Donation retrieved successfully' })
  async findOne(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.donationsService.findOne(tenantId, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete donation' })
  @ApiParam({ name: 'id', description: 'Donation ID' })
  @ApiResponse({ status: 200, description: 'Donation deleted successfully' })
  async remove(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.donationsService.remove(tenantId, id);
  }
}

