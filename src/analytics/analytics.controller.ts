import { Controller, Get, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { AnalyticsQueryDto } from './dto/analytics-query.dto';
import { ApiKeyGuard } from '../auth/guards/api-key.guard';
import { TenantId } from '../auth/decorators/tenant.decorator';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(ApiKeyGuard)
@UseInterceptors(CacheInterceptor)
@ApiHeader({ name: 'x-api-key', description: 'API Key for authentication' })
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('summary')
  @CacheTTL(60)
  @ApiOperation({ summary: 'Get Masjid analytics summary (members, events, donations, etc.)' })
  @ApiResponse({ status: 200, description: 'Analytics summary retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getSummary(@Query() query: AnalyticsQueryDto, @TenantId() tenantId: string) {
    return this.analyticsService.getSummary(tenantId, query);
  }
}

