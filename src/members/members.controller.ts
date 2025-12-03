import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { MembersService } from './members.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { SavePushTokenDto } from './dto/save-push-token.dto';
import { AdminJwtGuard } from '../auth/guards/admin-jwt.guard';
import { ApiKeyGuard } from '../auth/guards/api-key.guard';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { TenantId } from '../auth/decorators/tenant.decorator';
import { MemberId } from '../auth/decorators/member.decorator';

@ApiTags('Members')
@Controller('members')
@ApiHeader({ name: 'x-api-key', description: 'API Key for tenant identification' })
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Post('register')
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Public member registration' })
  @ApiResponse({ status: 201, description: 'Member registered successfully' })
  @ApiResponse({ status: 409, description: 'Username or email already exists' })
  async register(@Body() createMemberDto: CreateMemberDto, @TenantId() tenantId: string) {
    return this.membersService.create(tenantId, createMemberDto);
  }

  @Post('push-token')
  @UseGuards(JwtGuard, ApiKeyGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Save push notification token' })
  @ApiResponse({ status: 200, description: 'Push token saved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async savePushToken(
    @Body() savePushTokenDto: SavePushTokenDto,
    @TenantId() tenantId: string,
    @MemberId() memberId: string,
  ) {
    return this.membersService.savePushToken(tenantId, memberId, savePushTokenDto.pushToken);
  }

  @Post()
  @UseGuards(AdminJwtGuard, ApiKeyGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create member' })
  @ApiResponse({ status: 201, description: 'Member created successfully' })
  @ApiResponse({ status: 409, description: 'Username or email already exists' })
  async create(@Body() createMemberDto: CreateMemberDto, @TenantId() tenantId: string) {
    return this.membersService.create(tenantId, createMemberDto);
  }

  @Get()
  @UseGuards(AdminJwtGuard, ApiKeyGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List members' })
  @ApiQuery({ name: 'status', required: false, enum: ['Active', 'Inactive'] })
  @ApiResponse({ status: 200, description: 'Members retrieved successfully' })
  async findAll(@Query('status') status: string, @TenantId() tenantId: string) {
    return this.membersService.findAll(tenantId, status);
  }

  @Get(':id')
  @UseGuards(AdminJwtGuard, ApiKeyGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get member by ID' })
  @ApiParam({ name: 'id', description: 'Member ID' })
  @ApiResponse({ status: 200, description: 'Member retrieved successfully' })
  async findOne(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.membersService.findOne(tenantId, id);
  }

  @Patch(':id')
  @UseGuards(AdminJwtGuard, ApiKeyGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update member' })
  @ApiParam({ name: 'id', description: 'Member ID' })
  @ApiResponse({ status: 200, description: 'Member updated successfully' })
  @ApiResponse({ status: 409, description: 'Username or email already exists' })
  async update(@Param('id') id: string, @Body() updateData: Partial<CreateMemberDto>, @TenantId() tenantId: string) {
    return this.membersService.update(tenantId, id, updateData);
  }

  @Delete(':id')
  @UseGuards(AdminJwtGuard, ApiKeyGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete member' })
  @ApiParam({ name: 'id', description: 'Member ID' })
  @ApiResponse({ status: 200, description: 'Member deleted successfully' })
  async remove(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.membersService.remove(tenantId, id);
  }
}

