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
exports.StaffController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const staff_service_1 = require("./staff.service");
const staff_dto_1 = require("./dto/staff.dto");
const supabase_auth_guard_1 = require("../../common/guards/supabase-auth.guard");
const tenant_guard_1 = require("../../common/guards/tenant.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const client_1 = require("@prisma/client");
let StaffController = class StaffController {
    staffService;
    constructor(staffService) {
        this.staffService = staffService;
    }
    async findAll(businessId) {
        return this.staffService.findAll(businessId);
    }
    async findOne(businessId, id) {
        return this.staffService.findOne(businessId, id);
    }
    async create(businessId, dto) {
        return this.staffService.create(businessId, dto);
    }
    async update(businessId, id, dto) {
        return this.staffService.update(businessId, id, dto);
    }
    async deactivate(businessId, id) {
        return this.staffService.deactivate(businessId, id);
    }
};
exports.StaffController = StaffController;
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.STAFF, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'List all staff members for the business tenant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of staff members' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.STAFF, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Get staff member details by ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Staff member details' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Staff member not found' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new staff member and assign services' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Staff member created' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, staff_dto_1.CreateStaffDto]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Update staff member and service assignments' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Staff member updated' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, staff_dto_1.UpdateStaffDto]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Deactivate staff member (soft-delete to preserve booking history)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Staff member deactivated' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "deactivate", null);
exports.StaffController = StaffController = __decorate([
    (0, swagger_1.ApiTags)('Staff'),
    (0, common_1.Controller)('staff'),
    (0, common_1.UseGuards)(supabase_auth_guard_1.SupabaseAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard),
    (0, swagger_1.ApiBearerAuth)('JWT'),
    __metadata("design:paramtypes", [staff_service_1.StaffService])
], StaffController);
//# sourceMappingURL=staff.controller.js.map