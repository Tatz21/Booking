import { Controller, Get, Post, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { BusinessService } from './business.service';
import { CreateBusinessDto, UpdateBusinessDto } from './dto/business.dto';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { Roles, Public } from '../../common/decorators/roles.decorator';
import { MembershipRole } from '@prisma/client';

@ApiTags('Business')
@Controller()
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @Post('business')
  @UseGuards(SupabaseAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Create a new business and assign caller as BUSINESS_OWNER' })
  @ApiResponse({ status: 201, description: 'Business created successfully' })
  async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateBusinessDto) {
    return this.businessService.create(user, dto);
  }

  @Get('business')
  @UseGuards(SupabaseAuthGuard, TenantGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Get current authenticated business tenant details' })
  @ApiResponse({ status: 200, description: 'Business tenant details' })
  async getMyBusiness(@CurrentUser('businessId') businessId: string) {
    return this.businessService.getMyBusiness(businessId);
  }

  @Get('business/analytics')
  @UseGuards(SupabaseAuthGuard, TenantGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Get business analytics: peak client booking times, staff performance & revenue' })
  @ApiResponse({ status: 200, description: 'Business analytics and peak hours heatmap' })
  async getAnalytics(@CurrentUser('businessId') businessId: string) {
    return this.businessService.getAnalytics(businessId);
  }

  @Patch('business')
  @UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.PLATFORM_ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Update business tenant profile (Owner/Admin only)' })
  @ApiResponse({ status: 200, description: 'Business updated' })
  async update(@CurrentUser('businessId') businessId: string, @Body() dto: UpdateBusinessDto) {
    return this.businessService.update(businessId, dto);
  }

  @Get('public/businesses/:slug')
  @Public()
  @ApiOperation({ summary: 'Get public business profile and service catalog by slug' })
  @ApiResponse({ status: 200, description: 'Public business profile' })
  @ApiResponse({ status: 404, description: 'Business not found' })
  async getPublicBySlug(@Param('slug') slug: string) {
    return this.businessService.getPublicBySlug(slug);
  }
}
