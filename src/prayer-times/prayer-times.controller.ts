import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiParam } from '@nestjs/swagger';
import { PrayerTimesService } from './prayer-times.service';
import { CreatePrayerTimeDto } from './dto/create-prayer-time.dto';
import { ApiKeyGuard } from '../auth/guards/api-key.guard';
import { TenantId } from '../auth/decorators/tenant.decorator';

@ApiTags('Prayer Times')
@Controller('prayer-times')
@UseGuards(ApiKeyGuard)
@ApiHeader({ name: 'x-api-key', description: 'API Key for authentication' })
export class PrayerTimesController {
  constructor(private readonly prayerTimesService: PrayerTimesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create prayer time' })
  @ApiResponse({ status: 201, description: 'Prayer time created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(@Body() createPrayerTimeDto: CreatePrayerTimeDto, @TenantId() tenantId: string) {
    return this.prayerTimesService.create(tenantId, createPrayerTimeDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all prayer times' })
  @ApiResponse({ status: 200, description: 'Prayer times retrieved successfully' })
  async findAll(@TenantId() tenantId: string) {
    return this.prayerTimesService.findAll(tenantId);
  }

  @Get('today')
  @ApiOperation({ summary: 'Get today\'s prayer times' })
  @ApiResponse({ status: 200, description: 'Today\'s prayer times retrieved successfully' })
  async findToday(@TenantId() tenantId: string) {
    return this.prayerTimesService.findToday(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get prayer time by ID' })
  @ApiParam({ name: 'id', description: 'Prayer time ID' })
  @ApiResponse({ status: 200, description: 'Prayer time retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Prayer time not found' })
  async findOne(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.prayerTimesService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update prayer time' })
  @ApiParam({ name: 'id', description: 'Prayer time ID' })
  @ApiResponse({ status: 200, description: 'Prayer time updated successfully' })
  async update(
    @Param('id') id: string,
    @Body() updateData: Partial<CreatePrayerTimeDto>,
    @TenantId() tenantId: string,
  ) {
    return this.prayerTimesService.update(tenantId, id, updateData);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete prayer time' })
  @ApiParam({ name: 'id', description: 'Prayer time ID' })
  @ApiResponse({ status: 200, description: 'Prayer time deleted successfully' })
  async remove(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.prayerTimesService.remove(tenantId, id);
  }
}

