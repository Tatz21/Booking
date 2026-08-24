"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AvailabilityController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const availability_service_1 = require("./availability.service");
const availability_dto_1 = require("./dto/availability.dto");
const supabase_auth_guard_1 = require("../../common/guards/supabase-auth.guard");
const tenant_guard_1 = require("../../common/guards/tenant.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const client_1 = require("@prisma/client");
let AvailabilityController = class AvailabilityController {
    availabilityService;
    constructor(availabilityService) {
        this.availabilityService = availabilityService;
    }
    async getBusinessConfig(businessId) {
        return this.availabilityService.getBusinessAvailabilityConfig(businessId);
    }
    async setBusinessHours(businessId, dto) {
        return this.availabilityService.setBusinessHours(businessId, dto);
    }
    async setStaffRules(businessId, staffId, dto) {
        return this.availabilityService.setStaffRules(businessId, staffId, dto);
    }
    async createException(businessId, dto) {
        return this.availabilityService.createException(businessId, dto);
    }
    async deleteException(businessId, id) {
        return this.availabilityService.deleteException(businessId, id);
    }
    async getPublicAvailability(slug, query) {
        return this.availabilityService.getPublicAvailability(slug, query);
    }
};
exports.AvailabilityController = AvailabilityController;
__decorate([
    (0, common_1.Get)('availability'),
    (0, common_1.UseGuards)(supabase_auth_guard_1.SupabaseAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.STAFF, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiBearerAuth)('JWT'),
    (0, swagger_1.ApiOperation)({ summary: 'Get business hours, exceptions, and staff availability rules' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Availability configuration' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AvailabilityController.prototype, "getBusinessConfig", null);
__decorate([
    (0, common_1.Post)('availability/business-hours'),
    (0, common_1.UseGuards)(supabase_auth_guard_1.SupabaseAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiBearerAuth)('JWT'),
    (0, swagger_1.ApiOperation)({ summary: 'Set weekly business hours' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Updated business hours' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, availability_dto_1.SetBusinessHoursDto]),
    __metadata("design:returntype", Promise)
], AvailabilityController.prototype, "setBusinessHours", null);
__decorate([
    (0, common_1.Post)('availability/staff-rules/:staffId'),
    (0, common_1.UseGuards)(supabase_auth_guard_1.SupabaseAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiBearerAuth)('JWT'),
    (0, swagger_1.ApiOperation)({ summary: 'Set availability rules for a specific staff member' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Updated staff rules' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __param(1, (0, common_1.Param)('staffId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, availability_dto_1.SetStaffAvailabilityRulesDto]),
    __metadata("design:returntype", Promise)
], AvailabilityController.prototype, "setStaffRules", null);
__decorate([
    (0, common_1.Post)('availability/exceptions'),
    (0, common_1.UseGuards)(supabase_auth_guard_1.SupabaseAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiBearerAuth)('JWT'),
    (0, swagger_1.ApiOperation)({ summary: 'Add a holiday, closure, or staff unavailability exception' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Created exception' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, availability_dto_1.CreateExceptionDto]),
    __metadata("design:returntype", Promise)
], AvailabilityController.prototype, "createException", null);
__decorate([
    (0, common_1.Delete)('availability/exceptions/:id'),
    (0, common_1.UseGuards)(supabase_auth_guard_1.SupabaseAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiBearerAuth)('JWT'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete an availability exception' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Deleted exception' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AvailabilityController.prototype, "deleteException", null);
__decorate([
    (0, common_1.Get)('public/businesses/:slug/availability'),
    (0, roles_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get authoritative available appointment slots for a business, date, and service' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of available slots' }),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, availability_dto_1.QueryPublicAvailabilityDto]),
    __metadata("design:returntype", Promise)
], AvailabilityController.prototype, "getPublicAvailability", null);
exports.AvailabilityController = AvailabilityController = __decorate([
    (0, swagger_1.ApiTags)('Availability'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [availability_service_1.AvailabilityService])
], AvailabilityController);
//# sourceMappingURL=availability.controller.js.map