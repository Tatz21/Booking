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
var AppointmentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
let AppointmentsService = AppointmentsService_1 = class AppointmentsService {
    prisma;
    logger = new common_1.Logger(AppointmentsService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createPublicBooking(slug, dto) {
        const business = await this.prisma.business.findUnique({
            where: { slug, status: 'ACTIVE' },
        });
        if (!business) {
            throw new common_1.NotFoundException(`Business "${slug}" not found or inactive`);
        }
        const service = await this.prisma.service.findFirst({
            where: { id: dto.serviceId, businessId: business.id, status: 'ACTIVE' },
        });
        if (!service) {
            throw new common_1.NotFoundException('Selected service not found or inactive');
        }
        const startAt = new Date(dto.startAt);
        if (isNaN(startAt.getTime()) || startAt.getTime() < Date.now() - 5 * 60 * 1000) {
            throw new common_1.BadRequestException('Appointment start time must be a valid upcoming date/time');
        }
        const endAt = new Date(startAt.getTime() + service.durationMinutes * 60 * 1000);
        let targetStaffId = dto.staffId;
        if (targetStaffId) {
            const staff = await this.prisma.staff.findFirst({
                where: { id: targetStaffId, businessId: business.id, status: 'ACTIVE' },
                include: { staffServices: true },
            });
            if (!staff || !staff.staffServices.some((ss) => ss.serviceId === service.id)) {
                throw new common_1.BadRequestException('Selected staff member cannot perform this service');
            }
        }
        else {
            const eligibleStaff = await this.prisma.staff.findMany({
                where: {
                    businessId: business.id,
                    status: 'ACTIVE',
                    staffServices: { some: { serviceId: service.id } },
                },
            });
            if (eligibleStaff.length === 0) {
                throw new common_1.BadRequestException('No active staff available for this service');
            }
            for (const st of eligibleStaff) {
                const conflict = await this.prisma.appointment.findFirst({
                    where: {
                        staffId: st.id,
                        status: { not: client_1.AppointmentStatus.CANCELLED },
                        startAt: { lt: endAt },
                        endAt: { gt: startAt },
                    },
                });
                if (!conflict) {
                    targetStaffId = st.id;
                    break;
                }
            }
            if (!targetStaffId) {
                throw new common_1.ConflictException('No staff members are available for the selected time slot');
            }
        }
        return this.prisma.$transaction(async (tx) => {
            const existingConflict = await tx.appointment.findFirst({
                where: {
                    staffId: targetStaffId,
                    status: { not: client_1.AppointmentStatus.CANCELLED },
                    startAt: { lt: endAt },
                    endAt: { gt: startAt },
                },
            });
            if (existingConflict) {
                throw new common_1.ConflictException('The selected time slot has just been reserved by another customer. Please choose another time.');
            }
            let customer = await tx.customer.findFirst({
                where: {
                    businessId: business.id,
                    OR: [
                        ...(dto.customerEmail ? [{ email: dto.customerEmail }] : []),
                        ...(dto.customerPhone ? [{ phone: dto.customerPhone }] : []),
                    ],
                },
            });
            if (!customer) {
                customer = await tx.customer.create({
                    data: {
                        businessId: business.id,
                        name: dto.customerName,
                        email: dto.customerEmail,
                        phone: dto.customerPhone,
                    },
                });
            }
            else {
                await tx.customer.update({
                    where: { id: customer.id },
                    data: {
                        name: dto.customerName,
                        ...(dto.customerEmail && !customer.email ? { email: dto.customerEmail } : {}),
                        ...(dto.customerPhone && !customer.phone ? { phone: dto.customerPhone } : {}),
                    },
                });
            }
            const appointment = await tx.appointment.create({
                data: {
                    businessId: business.id,
                    customerId: customer.id,
                    staffId: targetStaffId,
                    serviceId: service.id,
                    startAt,
                    endAt,
                    status: client_1.AppointmentStatus.CONFIRMED,
                    paymentStatus: client_1.PaymentStatus.UNPAID,
                    priceMinor: service.priceMinor,
                    currency: service.currency,
                    customerNotes: dto.customerNotes,
                },
                include: {
                    service: { select: { id: true, name: true, durationMinutes: true } },
                    staff: { select: { id: true, name: true } },
                    customer: { select: { id: true, name: true, email: true, phone: true } },
                    business: { select: { id: true, name: true, slug: true, timezone: true, currency: true } },
                },
            });
            return appointment;
        }, {
            isolationLevel: client_1.Prisma.TransactionIsolationLevel.Serializable,
        });
    }
    async findAll(businessId, query) {
        const where = {
            businessId,
            ...(query.status ? { status: query.status } : {}),
            ...(query.staffId ? { staffId: query.staffId } : {}),
            ...(query.dateFrom || query.dateTo
                ? {
                    startAt: {
                        ...(query.dateFrom ? { gte: new Date(query.dateFrom) } : {}),
                        ...(query.dateTo ? { lte: new Date(query.dateTo) } : {}),
                    },
                }
                : {}),
        };
        const [items, total] = await Promise.all([
            this.prisma.appointment.findMany({
                where,
                include: {
                    customer: { select: { id: true, name: true, email: true, phone: true } },
                    staff: { select: { id: true, name: true } },
                    service: { select: { id: true, name: true, durationMinutes: true } },
                    payments: true,
                },
                orderBy: { startAt: 'asc' },
                skip: query.skip,
                take: query.limit,
            }),
            this.prisma.appointment.count({ where }),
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
    async findOne(businessId, id) {
        const appointment = await this.prisma.appointment.findFirst({
            where: { id, businessId },
            include: {
                customer: true,
                staff: true,
                service: true,
                payments: true,
                notifications: true,
            },
        });
        if (!appointment) {
            throw new common_1.NotFoundException(`Appointment with ID "${id}" not found`);
        }
        return appointment;
    }
    async updateStatus(businessId, id, dto) {
        await this.findOne(businessId, id);
        return this.prisma.appointment.update({
            where: { id },
            data: {
                status: dto.status,
                ...(dto.paymentStatus ? { paymentStatus: dto.paymentStatus } : {}),
            },
            include: {
                customer: true,
                staff: true,
                service: true,
            },
        });
    }
    async cancel(businessId, id, dto) {
        const appointment = await this.findOne(businessId, id);
        if (appointment.status === client_1.AppointmentStatus.CANCELLED) {
            throw new common_1.BadRequestException('Appointment is already cancelled');
        }
        return this.prisma.appointment.update({
            where: { id },
            data: {
                status: client_1.AppointmentStatus.CANCELLED,
                customerNotes: dto?.reason
                    ? `${appointment.customerNotes ? appointment.customerNotes + '\n' : ''}[Cancelled]: ${dto.reason}`
                    : appointment.customerNotes,
            },
            include: {
                customer: true,
                staff: true,
                service: true,
            },
        });
    }
};
exports.AppointmentsService = AppointmentsService;
exports.AppointmentsService = AppointmentsService = AppointmentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AppointmentsService);
//# sourceMappingURL=appointments.service.js.map