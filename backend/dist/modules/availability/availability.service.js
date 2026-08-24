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
exports.AvailabilityService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
let AvailabilityService = class AvailabilityService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getBusinessAvailabilityConfig(businessId) {
        const [businessHours, exceptions, staff] = await Promise.all([
            this.prisma.businessHours.findMany({
                where: { businessId },
                orderBy: { dayOfWeek: 'asc' },
            }),
            this.prisma.availabilityException.findMany({
                where: { businessId, date: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
                include: { staff: true },
                orderBy: { date: 'asc' },
            }),
            this.prisma.staff.findMany({
                where: { businessId, status: 'ACTIVE' },
                include: {
                    availabilityRules: { orderBy: { dayOfWeek: 'asc' } },
                },
            }),
        ]);
        return {
            businessHours,
            exceptions,
            staffAvailability: staff.map((s) => ({
                staffId: s.id,
                staffName: s.name,
                rules: s.availabilityRules,
            })),
        };
    }
    async setBusinessHours(businessId, dto) {
        return this.prisma.$transaction(async (tx) => {
            await tx.businessHours.deleteMany({
                where: { businessId },
            });
            if (dto.windows.length > 0) {
                await tx.businessHours.createMany({
                    data: dto.windows.map((w) => ({
                        businessId,
                        dayOfWeek: w.dayOfWeek,
                        startTime: w.startTime,
                        endTime: w.endTime,
                    })),
                });
            }
            return tx.businessHours.findMany({
                where: { businessId },
                orderBy: { dayOfWeek: 'asc' },
            });
        });
    }
    async setStaffRules(businessId, staffId, dto) {
        const staff = await this.prisma.staff.findFirst({
            where: { id: staffId, businessId },
        });
        if (!staff) {
            throw new common_1.NotFoundException('Staff member not found in your business');
        }
        return this.prisma.$transaction(async (tx) => {
            await tx.availabilityRule.deleteMany({
                where: { staffId },
            });
            if (dto.rules.length > 0) {
                await tx.availabilityRule.createMany({
                    data: dto.rules.map((r) => ({
                        staffId,
                        dayOfWeek: r.dayOfWeek,
                        startTime: r.startTime,
                        endTime: r.endTime,
                    })),
                });
            }
            return tx.availabilityRule.findMany({
                where: { staffId },
                orderBy: { dayOfWeek: 'asc' },
            });
        });
    }
    async createException(businessId, dto) {
        if (dto.staffId) {
            const staff = await this.prisma.staff.findFirst({
                where: { id: dto.staffId, businessId },
            });
            if (!staff) {
                throw new common_1.NotFoundException('Staff member not found in your business');
            }
        }
        return this.prisma.availabilityException.create({
            data: {
                businessId,
                staffId: dto.staffId,
                date: new Date(dto.date),
                startTime: dto.startTime,
                endTime: dto.endTime,
                type: dto.type,
                reason: dto.reason,
            },
        });
    }
    async deleteException(businessId, id) {
        const exception = await this.prisma.availabilityException.findFirst({
            where: { id, businessId },
        });
        if (!exception) {
            throw new common_1.NotFoundException('Availability exception not found');
        }
        return this.prisma.availabilityException.delete({
            where: { id },
        });
    }
    async getPublicAvailability(slug, query) {
        const business = await this.prisma.business.findUnique({
            where: { slug, status: 'ACTIVE' },
        });
        if (!business) {
            throw new common_1.NotFoundException(`Business "${slug}" not found or inactive`);
        }
        const service = await this.prisma.service.findFirst({
            where: { id: query.serviceId, businessId: business.id, status: 'ACTIVE' },
        });
        if (!service) {
            throw new common_1.NotFoundException('Selected service not found or inactive');
        }
        let candidateStaffIds = [];
        if (query.staffId) {
            const staff = await this.prisma.staff.findFirst({
                where: { id: query.staffId, businessId: business.id, status: 'ACTIVE' },
                include: { staffServices: true },
            });
            if (!staff || !staff.staffServices.some((ss) => ss.serviceId === service.id)) {
                throw new common_1.BadRequestException('Selected staff member cannot perform this service');
            }
            candidateStaffIds = [staff.id];
        }
        else {
            const staffList = await this.prisma.staff.findMany({
                where: {
                    businessId: business.id,
                    status: 'ACTIVE',
                    staffServices: {
                        some: { serviceId: service.id },
                    },
                },
            });
            candidateStaffIds = staffList.map((s) => s.id);
        }
        if (candidateStaffIds.length === 0) {
            return {
                date: query.date,
                service: {
                    id: service.id,
                    name: service.name,
                    durationMinutes: service.durationMinutes,
                    priceMinor: Number(service.priceMinor),
                    currency: service.currency,
                },
                slots: [],
            };
        }
        const [yearStr, monthStr, dayStr] = query.date.split('-');
        const year = parseInt(yearStr, 10);
        const month = parseInt(monthStr, 10) - 1;
        const day = parseInt(dayStr, 10);
        const targetDateObj = new Date(Date.UTC(year, month, day));
        const dayOfWeek = targetDateObj.getUTCDay();
        const businessException = await this.prisma.availabilityException.findFirst({
            where: {
                businessId: business.id,
                staffId: null,
                date: {
                    gte: new Date(Date.UTC(year, month, day, 0, 0, 0)),
                    lte: new Date(Date.UTC(year, month, day, 23, 59, 59)),
                },
            },
        });
        if (businessException &&
            (businessException.type === client_1.ExceptionType.BUSINESS_CLOSURE ||
                businessException.type === client_1.ExceptionType.HOLIDAY) &&
            !businessException.startTime) {
            return {
                date: query.date,
                service: {
                    id: service.id,
                    name: service.name,
                    durationMinutes: service.durationMinutes,
                    priceMinor: Number(service.priceMinor),
                    currency: service.currency,
                },
                slots: [],
            };
        }
        const businessHours = await this.prisma.businessHours.findMany({
            where: { businessId: business.id, dayOfWeek },
        });
        if (businessHours.length === 0) {
            return {
                date: query.date,
                service: {
                    id: service.id,
                    name: service.name,
                    durationMinutes: service.durationMinutes,
                    priceMinor: Number(service.priceMinor),
                    currency: service.currency,
                },
                slots: [],
            };
        }
        const staffMembers = await this.prisma.staff.findMany({
            where: { id: { in: candidateStaffIds } },
            include: {
                availabilityRules: { where: { dayOfWeek } },
                availabilityExceptions: {
                    where: {
                        date: {
                            gte: new Date(Date.UTC(year, month, day, 0, 0, 0)),
                            lte: new Date(Date.UTC(year, month, day, 23, 59, 59)),
                        },
                    },
                },
                appointments: {
                    where: {
                        status: { not: 'CANCELLED' },
                        startAt: {
                            gte: new Date(Date.UTC(year, month, day, 0, 0, 0)),
                            lte: new Date(Date.UTC(year, month, day, 23, 59, 59)),
                        },
                    },
                },
            },
        });
        const slotMap = new Map();
        const durationMs = service.durationMinutes * 60 * 1000;
        const stepMinutes = Math.min(30, service.durationMinutes);
        const stepMs = stepMinutes * 60 * 1000;
        for (const staff of staffMembers) {
            const staffExc = staff.availabilityExceptions.find((e) => e.type === client_1.ExceptionType.STAFF_UNAVAILABLE && !e.startTime);
            if (staffExc) {
                continue;
            }
            const rules = staff.availabilityRules.length > 0 ? staff.availabilityRules : businessHours;
            for (const rule of rules) {
                const [startH, startM] = rule.startTime.split(':').map((v) => parseInt(v, 10));
                const [endH, endM] = rule.endTime.split(':').map((v) => parseInt(v, 10));
                const windowStart = new Date(Date.UTC(year, month, day, startH, startM, 0)).getTime();
                const windowEnd = new Date(Date.UTC(year, month, day, endH, endM, 0)).getTime();
                for (let slotStart = windowStart; slotStart + durationMs <= windowEnd; slotStart += stepMs) {
                    const slotEnd = slotStart + durationMs;
                    const hasConflict = staff.appointments.some((appt) => {
                        const apptStart = new Date(appt.startAt).getTime();
                        const apptEnd = new Date(appt.endAt).getTime();
                        return slotStart < apptEnd && slotEnd > apptStart;
                    });
                    if (hasConflict) {
                        continue;
                    }
                    const slotStartDate = new Date(slotStart);
                    const slotEndDate = new Date(slotEnd);
                    const startIso = slotStartDate.toISOString();
                    const endIso = slotEndDate.toISOString();
                    const formatTime = (d) => {
                        const h = d.getUTCHours().toString().padStart(2, '0');
                        const m = d.getUTCMinutes().toString().padStart(2, '0');
                        return `${h}:${m}`;
                    };
                    const key = `${startIso}_${endIso}`;
                    if (!slotMap.has(key)) {
                        slotMap.set(key, {
                            startAt: startIso,
                            endAt: endIso,
                            startTimeFormatted: formatTime(slotStartDate),
                            endTimeFormatted: formatTime(slotEndDate),
                            staff: [{ id: staff.id, name: staff.name }],
                        });
                    }
                    else {
                        slotMap.get(key).staff.push({ id: staff.id, name: staff.name });
                    }
                }
            }
        }
        const sortedSlots = Array.from(slotMap.values()).sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());
        return {
            date: query.date,
            service: {
                id: service.id,
                name: service.name,
                durationMinutes: service.durationMinutes,
                priceMinor: Number(service.priceMinor),
                currency: service.currency,
            },
            slots: sortedSlots,
        };
    }
};
exports.AvailabilityService = AvailabilityService;
exports.AvailabilityService = AvailabilityService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AvailabilityService);
//# sourceMappingURL=availability.service.js.map