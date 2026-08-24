import { Injectable, NotFoundException, BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreatePublicBookingDto,
  QueryAppointmentsDto,
  UpdateAppointmentStatusDto,
  CancelAppointmentDto,
} from './dto/appointment.dto';
import { AppointmentStatus, PaymentStatus, Prisma } from '@prisma/client';

@Injectable()
export class AppointmentsService {
  private readonly logger = new Logger(AppointmentsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Public atomic appointment creation with concurrency protection against double-bookings
   */
  async createPublicBooking(slug: string, dto: CreatePublicBookingDto) {
    // 1. Authoritatively resolve business
    const business = await this.prisma.business.findUnique({
      where: { slug, status: 'ACTIVE' },
    });

    if (!business) {
      throw new NotFoundException(`Business "${slug}" not found or inactive`);
    }

    // 2. Authoritatively resolve service
    const service = await this.prisma.service.findFirst({
      where: { id: dto.serviceId, businessId: business.id, status: 'ACTIVE' },
    });

    if (!service) {
      throw new NotFoundException('Selected service not found or inactive');
    }

    const startAt = new Date(dto.startAt);
    if (isNaN(startAt.getTime()) || startAt.getTime() < Date.now() - 5 * 60 * 1000) {
      throw new BadRequestException('Appointment start time must be a valid upcoming date/time');
    }

    // Authoritative end time from service duration
    const endAt = new Date(startAt.getTime() + service.durationMinutes * 60 * 1000);

    // 3. Resolve eligible staff
    let targetStaffId = dto.staffId;

    if (targetStaffId) {
      const staff = await this.prisma.staff.findFirst({
        where: { id: targetStaffId, businessId: business.id, status: 'ACTIVE' },
        include: { staffServices: true },
      });

      if (!staff || !staff.staffServices.some((ss) => ss.serviceId === service.id)) {
        throw new BadRequestException('Selected staff member cannot perform this service');
      }
    } else {
      // Find active staff assigned to this service
      const eligibleStaff = await this.prisma.staff.findMany({
        where: {
          businessId: business.id,
          status: 'ACTIVE',
          staffServices: { some: { serviceId: service.id } },
        },
      });

      if (eligibleStaff.length === 0) {
        throw new BadRequestException('No active staff available for this service');
      }

      // Pick first staff without conflict
      for (const st of eligibleStaff) {
        const conflict = await this.prisma.appointment.findFirst({
          where: {
            staffId: st.id,
            status: { not: AppointmentStatus.CANCELLED },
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
        throw new ConflictException('No staff members are available for the selected time slot');
      }
    }

    // 4. Atomic PostgreSQL Transaction with Serializable isolation to prevent double bookings
    return this.prisma.$transaction(
      async (tx: any) => {
        // Re-check conflict inside transaction
        const existingConflict = await tx.appointment.findFirst({
          where: {
            staffId: targetStaffId,
            status: { not: AppointmentStatus.CANCELLED },
            startAt: { lt: endAt },
            endAt: { gt: startAt },
          },
        });

        if (existingConflict) {
          throw new ConflictException(
            'The selected time slot has just been reserved by another customer. Please choose another time.',
          );
        }

        // 5. Find or create Customer under this business tenant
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
        } else {
          // Update customer name if provided
          await tx.customer.update({
            where: { id: customer.id },
            data: {
              name: dto.customerName,
              ...(dto.customerEmail && !customer.email ? { email: dto.customerEmail } : {}),
              ...(dto.customerPhone && !customer.phone ? { phone: dto.customerPhone } : {}),
            },
          });
        }

        // 6. Create Appointment with price snapshot
        const appointment = await tx.appointment.create({
          data: {
            businessId: business.id,
            customerId: customer.id,
            staffId: targetStaffId!,
            serviceId: service.id,
            startAt,
            endAt,
            status: AppointmentStatus.CONFIRMED,
            paymentStatus: PaymentStatus.UNPAID,
            priceMinor: service.priceMinor, // Price snapshot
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
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  }

  async findAll(businessId: string, query: QueryAppointmentsDto) {
    const where: Prisma.AppointmentWhereInput = {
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

  async findOne(businessId: string, id: string) {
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
      throw new NotFoundException(`Appointment with ID "${id}" not found`);
    }

    return appointment;
  }

  async updateStatus(businessId: string, id: string, dto: UpdateAppointmentStatusDto) {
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

  async cancel(businessId: string, id: string, dto?: CancelAppointmentDto) {
    const appointment = await this.findOne(businessId, id);

    if (appointment.status === AppointmentStatus.CANCELLED) {
      throw new BadRequestException('Appointment is already cancelled');
    }

    return this.prisma.appointment.update({
      where: { id },
      data: {
        status: AppointmentStatus.CANCELLED,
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
}
