import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { MembershipRole } from '@prisma/client';

@ApiTags('Customers')
@Controller('customers')
@UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
@Roles(MembershipRole.BUSINESS_OWNER, MembershipRole.STAFF, MembershipRole.PLATFORM_ADMIN)
@ApiBearerAuth('JWT')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  @ApiOperation({ summary: 'List customer directory for the business tenant' })
  @ApiResponse({ status: 200, description: 'Paginated customer directory' })
  async findAll(@CurrentUser('businessId') businessId: string, @Query() query: PaginationDto) {
    return this.customersService.findAll(businessId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get customer details and their booking history' })
  @ApiResponse({ status: 200, description: 'Customer details with appointments' })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  async findOne(@CurrentUser('businessId') businessId: string, @Param('id') id: string) {
    return this.customersService.findOne(businessId, id);
  }
}
