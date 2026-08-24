import { Controller, Get, Patch, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiProperty } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { BusinessStatus, MembershipRole } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateBusinessStatusDto {
  @ApiProperty({ enum: BusinessStatus })
  @IsEnum(BusinessStatus)
  status: BusinessStatus;
}

@ApiTags('Admin')
@Controller('admin')
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Roles(MembershipRole.PLATFORM_ADMIN)
@ApiBearerAuth('JWT')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('businesses')
  @ApiOperation({ summary: 'List all businesses across platform (Platform Admin only)' })
  @ApiResponse({ status: 200, description: 'List of businesses' })
  async listBusinesses(@Query() query: PaginationDto) {
    return this.adminService.listBusinesses(query);
  }

  @Get('users')
  @ApiOperation({ summary: 'List all registered users (Platform Admin only)' })
  @ApiResponse({ status: 200, description: 'List of users' })
  async listUsers(@Query() query: PaginationDto) {
    return this.adminService.listUsers(query);
  }

  @Get('appointments')
  @ApiOperation({ summary: 'List global appointments log (Platform Admin only)' })
  @ApiResponse({ status: 200, description: 'Global appointments log' })
  async listAppointments(@Query() query: PaginationDto) {
    return this.adminService.listAppointments(query);
  }

  @Patch('businesses/:id/status')
  @ApiOperation({ summary: 'Change business status (ACTIVE, INACTIVE, SUSPENDED)' })
  @ApiResponse({ status: 200, description: 'Business status updated' })
  async updateBusinessStatus(@Param('id') id: string, @Body() dto: UpdateBusinessStatusDto) {
    return this.adminService.updateBusinessStatus(id, dto.status);
  }
}
