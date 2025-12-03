import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('Root')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Get API endpoints information' })
  @ApiResponse({ status: 200, description: 'API endpoints information' })
  getApiInfo() {
    return this.appService.getApiInfo();
  }
}
