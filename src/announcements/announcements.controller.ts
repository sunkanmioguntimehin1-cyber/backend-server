import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiParam, ApiQuery } from '@nestjs/swagger';
import { AnnouncementsService } from './announcements.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { ApiKeyGuard } from '../auth/guards/api-key.guard';
import { TenantId } from '../auth/decorators/tenant.decorator';

@ApiTags('Announcements')
@Controller('announcements')
@UseGuards(ApiKeyGuard)
@ApiHeader({ name: 'x-api-key', description: 'API Key for authentication' })
export class AnnouncementsController {
  constructor(private readonly announcementsService: AnnouncementsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create announcement' })
  @ApiResponse({ status: 201, description: 'Announcement created successfully' })
  async create(@Body() createAnnouncementDto: CreateAnnouncementDto, @TenantId() tenantId: string) {
    return this.announcementsService.create(tenantId, createAnnouncementDto);
  }

  @Get()
  @ApiOperation({ summary: 'List announcements' })
  @ApiQuery({ name: 'status', required: false, enum: ['Active', 'Inactive'] })
  @ApiResponse({ status: 200, description: 'Announcements retrieved successfully' })
  async findAll(@Query('status') status: string, @TenantId() tenantId: string) {
    return this.announcementsService.findAll(tenantId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get announcement by ID' })
  @ApiParam({ name: 'id', description: 'Announcement ID' })
  @ApiResponse({ status: 200, description: 'Announcement retrieved successfully' })
  async findOne(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.announcementsService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update announcement' })
  @ApiParam({ name: 'id', description: 'Announcement ID' })
  @ApiResponse({ status: 200, description: 'Announcement updated successfully' })
  async update(@Param('id') id: string, @Body() updateData: Partial<CreateAnnouncementDto>, @TenantId() tenantId: string) {
    return this.announcementsService.update(tenantId, id, updateData);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete announcement' })
  @ApiParam({ name: 'id', description: 'Announcement ID' })
  @ApiResponse({ status: 200, description: 'Announcement deleted successfully' })
  async remove(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.announcementsService.remove(tenantId, id);
  }
}

