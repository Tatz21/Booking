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
exports.ServicesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
let ServicesService = class ServicesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(businessId) {
        return this.prisma.service.findMany({
            where: { businessId },
            include: {
                staffServices: {
                    include: {
                        staff: {
                            select: {
                                id: true,
                                name: true,
                                status: true,
                            },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
    }
    async findOne(businessId, id) {
        const service = await this.prisma.service.findFirst({
            where: { id, businessId },
            include: {
                staffServices: {
                    include: {
                        staff: {
                            select: {
                                id: true,
                                name: true,
                                status: true,
                            },
                        },
                    },
                },
            },
        });
        if (!service) {
            throw new common_1.NotFoundException(`Service with ID "${id}" not found`);
        }
        return service;
    }
    async create(businessId, dto) {
        return this.prisma.service.create({
            data: {
                businessId,
                name: dto.name,
                description: dto.description,
                durationMinutes: dto.durationMinutes,
                priceMinor: BigInt(dto.priceMinor),
                currency: dto.currency || 'INR',
                status: client_1.ServiceStatus.ACTIVE,
            },
        });
    }
    async update(businessId, id, dto) {
        await this.findOne(businessId, id);
        return this.prisma.service.update({
            where: { id },
            data: {
                name: dto.name,
                description: dto.description,
                durationMinutes: dto.durationMinutes,
                priceMinor: dto.priceMinor !== undefined ? BigInt(dto.priceMinor) : undefined,
                currency: dto.currency,
                status: dto.status,
            },
        });
    }
    async deactivate(businessId, id) {
        await this.findOne(businessId, id);
        return this.prisma.service.update({
            where: { id },
            data: { status: client_1.ServiceStatus.INACTIVE },
        });
    }
};
exports.ServicesService = ServicesService;
exports.ServicesService = ServicesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ServicesService);
//# sourceMappingURL=services.service.js.map