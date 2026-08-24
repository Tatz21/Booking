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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let AdminService = class AdminService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async listBusinesses(query) {
        const [items, total] = await Promise.all([
            this.prisma.business.findMany({
                include: {
                    _count: {
                        select: { staff: true, services: true, appointments: true, customers: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip: query.skip,
                take: query.limit,
            }),
            this.prisma.business.count(),
        ]);
        return {
            items,
            meta: {
                total,
                page: query.page || 1,
                limit: query.limit || 20,
                totalPages: Math.ceil(total / (query.limit || 20)),
            },
        };
    }
    async listUsers(query) {
        const [items, total] = await Promise.all([
            this.prisma.user.findMany({
                include: {
                    memberships: {
                        include: { business: { select: { id: true, name: true, slug: true } } },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip: query.skip,
                take: query.limit,
            }),
            this.prisma.user.count(),
        ]);
        return {
            items,
            meta: {
                total,
                page: query.page || 1,
                limit: query.limit || 20,
                totalPages: Math.ceil(total / (query.limit || 20)),
            },
        };
    }
    async listAppointments(query) {
        const [items, total] = await Promise.all([
            this.prisma.appointment.findMany({
                include: {
                    business: { select: { id: true, name: true, slug: true } },
                    service: { select: { id: true, name: true } },
                    staff: { select: { id: true, name: true } },
                    customer: { select: { id: true, name: true, email: true } },
                },
                orderBy: { startAt: 'desc' },
                skip: query.skip,
                take: query.limit,
            }),
            this.prisma.appointment.count(),
        ]);
        return {
            items,
            meta: {
                total,
                page: query.page || 1,
                limit: query.limit || 20,
                totalPages: Math.ceil(total / (query.limit || 20)),
            },
        };
    }
    async updateBusinessStatus(id, status) {
        const business = await this.prisma.business.findUnique({
            where: { id },
        });
        if (!business) {
            throw new common_1.NotFoundException('Business not found');
        }
        return this.prisma.business.update({
            where: { id },
            data: { status },
        });
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map