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
exports.AdminController = exports.UpdateBusinessStatusDto = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const admin_service_1 = require("./admin.service");
const pagination_dto_1 = require("../../common/dto/pagination.dto");
const supabase_auth_guard_1 = require("../../common/guards/supabase-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class UpdateBusinessStatusDto {
    status;
}
exports.UpdateBusinessStatusDto = UpdateBusinessStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.BusinessStatus }),
    (0, class_validator_1.IsEnum)(client_1.BusinessStatus),
    __metadata("design:type", String)
], UpdateBusinessStatusDto.prototype, "status", void 0);
let AdminController = class AdminController {
    adminService;
    constructor(adminService) {
        this.adminService = adminService;
    }
    async listBusinesses(query) {
        return this.adminService.listBusinesses(query);
    }
    async listUsers(query) {
        return this.adminService.listUsers(query);
    }
    async listAppointments(query) {
        return this.adminService.listAppointments(query);
    }
    async updateBusinessStatus(id, dto) {
        return this.adminService.updateBusinessStatus(id, dto.status);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('businesses'),
    (0, swagger_1.ApiOperation)({ summary: 'List all businesses across platform (Platform Admin only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of businesses' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "listBusinesses", null);
__decorate([
    (0, common_1.Get)('users'),
    (0, swagger_1.ApiOperation)({ summary: 'List all registered users (Platform Admin only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of users' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "listUsers", null);
__decorate([
    (0, common_1.Get)('appointments'),
    (0, swagger_1.ApiOperation)({ summary: 'List global appointments log (Platform Admin only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Global appointments log' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "listAppointments", null);
__decorate([
    (0, common_1.Patch)('businesses/:id/status'),
    (0, swagger_1.ApiOperation)({ summary: 'Change business status (ACTIVE, INACTIVE, SUSPENDED)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Business status updated' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateBusinessStatusDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateBusinessStatus", null);
exports.AdminController = AdminController = __decorate([
    (0, swagger_1.ApiTags)('Admin'),
    (0, common_1.Controller)('admin'),
    (0, common_1.UseGuards)(supabase_auth_guard_1.SupabaseAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiBearerAuth)('JWT'),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map