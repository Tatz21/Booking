import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AvailabilityService } from './availability.service';
import {
  SetBusinessHoursDto,
  SetStaffAvailabilityRulesDto,
  CreateExceptionDto,
  QueryPublicAvailabilityDto,
} from './dto/availability.dto';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles, Public } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { MembershipRole } from '@prisma/client';

@ApiTags('Availability')
@Controller()
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Get('availability')
  @UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.STAFF, MembershipRole.PLATFORM_ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Get business hours, exceptions, and staff availability rules' })
  @ApiResponse({ status: 200, description: 'Availability configuration' })
  async getBusinessConfig(@CurrentUser('businessId') businessId: string) {
    return this.availabilityService.getBusinessAvailabilityConfig(businessId);
  }

  @Post('availability/business-hours')
  @UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.PLATFORM_ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Set weekly business hours' })
  @ApiResponse({ status: 200, description: 'Updated business hours' })
  async setBusinessHours(
    @CurrentUser('businessId') businessId: string,
    @Body() dto: SetBusinessHoursDto,
  ) {
    return this.availabilityService.setBusinessHours(businessId, dto);
  }

  @Post('availability/staff-rules/:staffId')
  @UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.PLATFORM_ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Set availability rules for a specific staff member' })
  @ApiResponse({ status: 200, description: 'Updated staff rules' })
  async setStaffRules(
    @CurrentUser('businessId') businessId: string,
    @Param('staffId') staffId: string,
    @Body() dto: SetStaffAvailabilityRulesDto,
  ) {
    return this.availabilityService.setStaffRules(businessId, staffId, dto);
  }

  @Post('availability/exceptions')
  @UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.PLATFORM_ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Add a holiday, closure, or staff unavailability exception' })
  @ApiResponse({ status: 201, description: 'Created exception' })
  async createException(
    @CurrentUser('businessId') businessId: string,
    @Body() dto: CreateExceptionDto,
  ) {
    return this.availabilityService.createException(businessId, dto);
  }

  @Delete('availability/exceptions/:id')
  @UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.PLATFORM_ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Delete an availability exception' })
  @ApiResponse({ status: 200, description: 'Deleted exception' })
  async deleteException(@CurrentUser('businessId') businessId: string, @Param('id') id: string) {
    return this.availabilityService.deleteException(businessId, id);
  }

  @Get('public/businesses/:slug/availability')
  @Public()
  @ApiOperation({ summary: 'Get authoritative available appointment slots for a business, date, and service' })
  @ApiResponse({ status: 200, description: 'List of available slots' })
  async getPublicAvailability(
    @Param('slug') slug: string,
    @Query() query: QueryPublicAvailabilityDto,
  ) {
    return this.availabilityService.getPublicAvailability(slug, query);
  }
}
