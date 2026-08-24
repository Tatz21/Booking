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
exports.BusinessService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
let BusinessService = class BusinessService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(user, dto) {
        const existing = await this.prisma.business.findUnique({
            where: { slug: dto.slug },
        });
        if (existing) {
            throw new common_1.ConflictException(`A business with slug "${dto.slug}" already exists`);
        }
        return this.prisma.$transaction(async (tx) => {
            const business = await tx.business.create({
                data: {
                    name: dto.name,
                    slug: dto.slug,
                    businessType: dto.businessType,
                    description: dto.description,
                    timezone: dto.timezone || 'Asia/Kolkata',
                    currency: dto.currency || 'INR',
                    status: client_1.BusinessStatus.ACTIVE,
                },
            });
            await tx.businessMembership.create({
                data: {
                    businessId: business.id,
                    userId: user.id,
                    role: client_1.MembershipRole.BUSINESS_OWNER,
                    status: client_1.MembershipStatus.ACTIVE,
                },
            });
            const defaultHours = [1, 2, 3, 4, 5, 6].map((day) => ({
                businessId: business.id,
                dayOfWeek: day,
                startTime: '09:00',
                endTime: '18:00',
            }));
            await tx.businessHours.createMany({
                data: defaultHours,
            });
            return business;
        });
    }
    async getMyBusiness(businessId) {
        const business = await this.prisma.business.findUnique({
            where: { id: businessId },
            include: {
                businessHours: {
                    orderBy: { dayOfWeek: 'asc' },
                },
                _count: {
                    select: {
                        staff: { where: { status: 'ACTIVE' } },
                        services: { where: { status: 'ACTIVE' } },
                        appointments: true,
                        customers: true,
                    },
                },
            },
        });
        if (!business) {
            throw new common_1.NotFoundException('Business tenant not found');
        }
        return business;
    }
    async update(businessId, dto) {
        const business = await this.prisma.business.findUnique({
            where: { id: businessId },
        });
        if (!business) {
            throw new common_1.NotFoundException('Business tenant not found');
        }
        return this.prisma.business.update({
            where: { id: businessId },
            data: dto,
        });
    }
    async getPublicBySlug(slug) {
        const business = await this.prisma.business.findUnique({
            where: { slug, status: client_1.BusinessStatus.ACTIVE },
            select: {
                id: true,
                name: true,
                slug: true,
                businessType: true,
                description: true,
                timezone: true,
                currency: true,
                businessHours: {
                    select: {
                        dayOfWeek: true,
                        startTime: true,
                        endTime: true,
                    },
                    orderBy: { dayOfWeek: 'asc' },
                },
                services: {
                    where: { status: 'ACTIVE' },
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        durationMinutes: true,
                        priceMinor: true,
                        currency: true,
                        staffServices: {
                            select: {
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
                },
                staff: {
                    where: { status: 'ACTIVE' },
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });
        if (!business) {
            throw new common_1.NotFoundException(`Business with slug "${slug}" not found or inactive`);
        }
        const formattedServices = business.services.map((s) => ({
            id: s.id,
            name: s.name,
            description: s.description,
            durationMinutes: s.durationMinutes,
            priceMinor: s.priceMinor,
            currency: s.currency,
            staff: s.staffServices
                .filter((ss) => ss.staff.status === 'ACTIVE')
                .map((ss) => ({ id: ss.staff.id, name: ss.staff.name })),
        }));
        return {
            ...business,
            services: formattedServices,
        };
    }
};
exports.BusinessService = BusinessService;
exports.BusinessService = BusinessService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BusinessService);
//# sourceMappingURL=business.service.js.map