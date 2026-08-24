import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AppointmentsService } from './appointments.service';
import {
  CreatePublicBookingDto,
  QueryAppointmentsDto,
  UpdateAppointmentStatusDto,
  CancelAppointmentDto,
} from './dto/appointment.dto';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles, Public } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { MembershipRole } from '@prisma/client';

@ApiTags('Appointments')
@Controller()
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post('public/businesses/:slug/appointments')
  @Public()
  @ApiOperation({ summary: 'Public atomic appointment booking with anti-double-booking protection' })
  @ApiResponse({ status: 201, description: 'Appointment booked successfully' })
  @ApiResponse({ status: 409, description: 'Time slot conflict / double-booking prevented' })
  async createPublicBooking(
    @Param('slug') slug: string,
    @Body() dto: CreatePublicBookingDto,
  ) {
    return this.appointmentsService.createPublicBooking(slug, dto);
  }

  @Get('appointments')
  @UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.STAFF, MembershipRole.PLATFORM_ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'List tenant appointments with filters (date, staff, status, pagination)' })
  @ApiResponse({ status: 200, description: 'Paginated appointments list' })
  async findAll(
    @CurrentUser('businessId') businessId: string,
    @Query() query: QueryAppointmentsDto,
  ) {
    return this.appointmentsService.findAll(businessId, query);
  }

  @Get('appointments/:id')
  @UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.STAFF, MembershipRole.PLATFORM_ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Get appointment details by ID' })
  @ApiResponse({ status: 200, description: 'Appointment details' })
  @ApiResponse({ status: 404, description: 'Appointment not found' })
  async findOne(@CurrentUser('businessId') businessId: string, @Param('id') id: string) {
    return this.appointmentsService.findOne(businessId, id);
  }

  @Patch('appointments/:id')
  @UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.STAFF, MembershipRole.PLATFORM_ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Update appointment status (CONFIRMED, COMPLETED, NO_SHOW, etc.)' })
  @ApiResponse({ status: 200, description: 'Appointment status updated' })
  async updateStatus(
    @CurrentUser('businessId') businessId: string,
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentStatusDto,
  ) {
    return this.appointmentsService.updateStatus(businessId, id, dto);
  }

  @Post('appointments/:id/cancel')
  @UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
  @Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.STAFF, MembershipRole.PLATFORM_ADMIN)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Cancel appointment and free up time slot' })
  @ApiResponse({ status: 200, description: 'Appointment cancelled' })
  async cancel(
    @CurrentUser('businessId') businessId: string,
    @Param('id') id: string,
    @Body() dto: CancelAppointmentDto,
  ) {
    return this.appointmentsService.cancel(businessId, id, dto);
  }
}
