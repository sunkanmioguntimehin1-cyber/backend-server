import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiParam } from '@nestjs/swagger';
import { MasjidEventsService } from './masjid-events.service';
import { CreateMasjidEventDto } from './dto/create-masjid-event.dto';
import { QueryMasjidEventsDto } from './dto/query-masjid-events.dto';
import { ApiKeyGuard } from '../auth/guards/api-key.guard';
import { TenantId } from '../auth/decorators/tenant.decorator';

@ApiTags('Masjid Events')
@Controller('masjid-events')
@UseGuards(ApiKeyGuard)
@ApiHeader({ name: 'x-api-key', description: 'API Key for authentication' })
export class MasjidEventsController {
  constructor(private readonly masjidEventsService: MasjidEventsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new Masjid event' })
  @ApiResponse({ status: 201, description: 'Event created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(@Body() createMasjidEventDto: CreateMasjidEventDto, @TenantId() tenantId: string) {
    return this.masjidEventsService.create(tenantId, createMasjidEventDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all Masjid events' })
  @ApiResponse({ status: 200, description: 'Events retrieved successfully' })
  async findAll(@Query() query: QueryMasjidEventsDto, @TenantId() tenantId: string) {
    return this.masjidEventsService.findAll(tenantId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get event by ID' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Event retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Event not found' })
  async findOne(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.masjidEventsService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update event' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Event updated successfully' })
  async update(
    @Param('id') id: string,
    @Body() updateData: Partial<CreateMasjidEventDto>,
    @TenantId() tenantId: string,
  ) {
    return this.masjidEventsService.update(tenantId, id, updateData);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete event' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Event deleted successfully' })
  async remove(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.masjidEventsService.remove(tenantId, id);
  }
}

