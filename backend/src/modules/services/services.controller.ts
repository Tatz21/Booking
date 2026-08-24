import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ServicesService } from './services.service';
import { CreateServiceDto, UpdateServiceDto } from './dto/service.dto';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { MembershipRole } from '@prisma/client';

@ApiTags('Services')
@Controller('services')
@UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
@ApiBearerAuth('JWT')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Get()
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.STAFF, MembershipRole.PLATFORM_ADMIN)
  @ApiOperation({ summary: 'List all services for the business tenant' })
  @ApiResponse({ status: 200, description: 'List of services' })
  async findAll(@CurrentUser('businessId') businessId: string) {
    return this.servicesService.findAll(businessId);
  }

  @Get(':id')
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.STAFF, MembershipRole.PLATFORM_ADMIN)
  @ApiOperation({ summary: 'Get service details by ID' })
  @ApiResponse({ status: 200, description: 'Service details' })
  @ApiResponse({ status: 404, description: 'Service not found' })
  async findOne(@CurrentUser('businessId') businessId: string, @Param('id') id: string) {
    return this.servicesService.findOne(businessId, id);
  }

  @Post()
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.PLATFORM_ADMIN)
  @ApiOperation({ summary: 'Create a new service' })
  @ApiResponse({ status: 201, description: 'Service created' })
  async create(@CurrentUser('businessId') businessId: string, @Body() dto: CreateServiceDto) {
    return this.servicesService.create(businessId, dto);
  }

  @Patch(':id')
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.PLATFORM_ADMIN)
  @ApiOperation({ summary: 'Update service details or price' })
  @ApiResponse({ status: 200, description: 'Service updated' })
  async update(
    @CurrentUser('businessId') businessId: string,
    @Param('id') id: string,
    @Body() dto: UpdateServiceDto,
  ) {
    return this.servicesService.update(businessId, id, dto);
  }

  @Delete(':id')
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.PLATFORM_ADMIN)
  @ApiOperation({ summary: 'Deactivate service (soft-delete to preserve booking history)' })
  @ApiResponse({ status: 200, description: 'Service deactivated' })
  async deactivate(@CurrentUser('businessId') businessId: string, @Param('id') id: string) {
    return this.servicesService.deactivate(businessId, id);
  }
}
