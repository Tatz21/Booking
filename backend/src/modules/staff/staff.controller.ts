import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { StaffService } from './staff.service';
import { CreateStaffDto, UpdateStaffDto } from './dto/staff.dto';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { MembershipRole } from '@prisma/client';

@ApiTags('Staff')
@Controller('staff')
@UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
@ApiBearerAuth('JWT')
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.STAFF, MembershipRole.PLATFORM_ADMIN)
  @ApiOperation({ summary: 'List all staff members for the business tenant' })
  @ApiResponse({ status: 200, description: 'List of staff members' })
  async findAll(@CurrentUser('businessId') businessId: string) {
    return this.staffService.findAll(businessId);
  }

  @Get(':id')
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.STAFF, MembershipRole.PLATFORM_ADMIN)
  @ApiOperation({ summary: 'Get staff member details by ID' })
  @ApiResponse({ status: 200, description: 'Staff member details' })
  @ApiResponse({ status: 404, description: 'Staff member not found' })
  async findOne(@CurrentUser('businessId') businessId: string, @Param('id') id: string) {
    return this.staffService.findOne(businessId, id);
  }

  @Post()
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.PLATFORM_ADMIN)
  @ApiOperation({ summary: 'Create a new staff member and assign services' })
  @ApiResponse({ status: 201, description: 'Staff member created' })
  async create(@CurrentUser('businessId') businessId: string, @Body() dto: CreateStaffDto) {
    return this.staffService.create(businessId, dto);
  }

  @Patch(':id')
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.PLATFORM_ADMIN)
  @ApiOperation({ summary: 'Update staff member and service assignments' })
  @ApiResponse({ status: 200, description: 'Staff member updated' })
  async update(
    @CurrentUser('businessId') businessId: string,
    @Param('id') id: string,
    @Body() dto: UpdateStaffDto,
  ) {
    return this.staffService.update(businessId, id, dto);
  }

  @Delete(':id')
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.PLATFORM_ADMIN)
  @ApiOperation({ summary: 'Deactivate staff member (soft-delete to preserve booking history)' })
  @ApiResponse({ status: 200, description: 'Staff member deactivated' })
  async deactivate(@CurrentUser('businessId') businessId: string, @Param('id') id: string) {
    return this.staffService.deactivate(businessId, id);
  }
}
