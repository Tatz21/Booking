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
exports.ServicesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const services_service_1 = require("./services.service");
const service_dto_1 = require("./dto/service.dto");
const supabase_auth_guard_1 = require("../../common/guards/supabase-auth.guard");
const tenant_guard_1 = require("../../common/guards/tenant.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const client_1 = require("@prisma/client");
let ServicesController = class ServicesController {
    servicesService;
    constructor(servicesService) {
        this.servicesService = servicesService;
    }
    async findAll(businessId) {
        return this.servicesService.findAll(businessId);
    }
    async findOne(businessId, id) {
        return this.servicesService.findOne(businessId, id);
    }
    async create(businessId, dto) {
        return this.servicesService.create(businessId, dto);
    }
    async update(businessId, id, dto) {
        return this.servicesService.update(businessId, id, dto);
    }
    async deactivate(businessId, id) {
        return this.servicesService.deactivate(businessId, id);
    }
};
exports.ServicesController = ServicesController;
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.STAFF, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'List all services for the business tenant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of services' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.STAFF, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Get service details by ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Service details' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Service not found' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new service' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Service created' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, service_dto_1.CreateServiceDto]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Update service details or price' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Service updated' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, service_dto_1.UpdateServiceDto]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)(client_1.MembershipRole.BUSINESS_OWNER, client_1.MembershipRole.PLATFORM_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Deactivate service (soft-delete to preserve booking history)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Service deactivated' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('businessId')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "deactivate", null);
exports.ServicesController = ServicesController = __decorate([
    (0, swagger_1.ApiTags)('Services'),
    (0, common_1.Controller)('services'),
    (0, common_1.UseGuards)(supabase_auth_guard_1.SupabaseAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard),
    (0, swagger_1.ApiBearerAuth)('JWT'),
    __metadata("design:paramtypes", [services_service_1.ServicesService])
], ServicesController);
//# sourceMappingURL=services.controller.js.map