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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
let StaffService = class StaffService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(businessId) {
        return this.prisma.staff.findMany({
            where: { businessId },
            include: {
                staffServices: {
                    include: {
                        service: true,
                    },
                },
                availabilityRules: {
                    orderBy: { dayOfWeek: 'asc' },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
    }
    async findOne(businessId, id) {
        const staff = await this.prisma.staff.findFirst({
            where: { id, businessId },
            include: {
                staffServices: {
                    include: {
                        service: true,
                    },
                },
                availabilityRules: {
                    orderBy: { dayOfWeek: 'asc' },
                },
                availabilityExceptions: {
                    where: { date: { gte: new Date() } },
                    orderBy: { date: 'asc' },
                },
            },
        });
        if (!staff) {
            throw new common_1.NotFoundException(`Staff member with ID "${id}" not found`);
        }
        return staff;
    }
    async create(businessId, dto) {
        if (dto.serviceIds && dto.serviceIds.length > 0) {
            const servicesCount = await this.prisma.service.count({
                where: {
                    id: { in: dto.serviceIds },
                    businessId,
                },
            });
            if (servicesCount !== dto.serviceIds.length) {
                throw new common_1.BadRequestException('One or more selected services do not belong to your business');
            }
        }
        return this.prisma.$transaction(async (tx) => {
            const staff = await tx.staff.create({
                data: {
                    businessId,
                    name: dto.name,
                    email: dto.email,
                    phone: dto.phone,
                    status: client_1.StaffStatus.ACTIVE,
                },
            });
            if (dto.serviceIds && dto.serviceIds.length > 0) {
                await tx.staffService.createMany({
                    data: dto.serviceIds.map((serviceId) => ({
                        staffId: staff.id,
                        serviceId,
                    })),
                });
            }
            const businessHours = await tx.businessHours.findMany({
                where: { businessId },
            });
            if (businessHours.length > 0) {
                await tx.availabilityRule.createMany({
                    data: businessHours.map((bh) => ({
                        staffId: staff.id,
                        dayOfWeek: bh.dayOfWeek,
                        startTime: bh.startTime,
                        endTime: bh.endTime,
                    })),
                });
            }
            return tx.staff.findUnique({
                where: { id: staff.id },
                include: {
                    staffServices: {
                        include: { service: true },
                    },
                    availabilityRules: true,
                },
            });
        });
    }
    async update(businessId, id, dto) {
        await this.findOne(businessId, id);
        if (dto.serviceIds && dto.serviceIds.length > 0) {
            const servicesCount = await this.prisma.service.count({
                where: {
                    id: { in: dto.serviceIds },
                    businessId,
                },
            });
            if (servicesCount !== dto.serviceIds.length) {
                throw new common_1.BadRequestException('One or more selected services do not belong to your business');
            }
        }
        return this.prisma.$transaction(async (tx) => {
            await tx.staff.update({
                where: { id },
                data: {
                    name: dto.name,
                    email: dto.email,
                    phone: dto.phone,
                    status: dto.status,
                },
            });
            if (dto.serviceIds !== undefined) {
                await tx.staffService.deleteMany({
                    where: { staffId: id },
                });
                if (dto.serviceIds.length > 0) {
                    await tx.staffService.createMany({
                        data: dto.serviceIds.map((serviceId) => ({
                            staffId: id,
                            serviceId,
                        })),
                    });
                }
            }
            return tx.staff.findUnique({
                where: { id },
                include: {
                    staffServices: {
                        include: { service: true },
                    },
                    availabilityRules: true,
                },
            });
        });
    }
    async deactivate(businessId, id) {
        await this.findOne(businessId, id);
        return this.prisma.staff.update({
            where: { id },
            data: { status: client_1.StaffStatus.INACTIVE },
        });
    }
};
exports.StaffService = StaffService;
exports.StaffService = StaffService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StaffService);
//# sourceMappingURL=staff.service.js.map