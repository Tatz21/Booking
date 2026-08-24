import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  SetBusinessHoursDto,
  SetStaffAvailabilityRulesDto,
  CreateExceptionDto,
  QueryPublicAvailabilityDto,
} from './dto/availability.dto';
import { ExceptionType } from '@prisma/client';

export interface CalculatedSlot {
  startAt: string; // ISO 8601 UTC
  endAt: string; // ISO 8601 UTC
  startTimeFormatted: string; // e.g. "09:30 AM" or "09:30"
  endTimeFormatted: string;
  staff: {
    id: string;
    name: string;
  }[];
}

@Injectable()
export class AvailabilityService {
  constructor(private readonly prisma: PrismaService) {}

  async getBusinessAvailabilityConfig(businessId: string) {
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

  async setBusinessHours(businessId: string, dto: SetBusinessHoursDto) {
    return this.prisma.$transaction(async (tx: any) => {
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

  async setStaffRules(businessId: string, staffId: string, dto: SetStaffAvailabilityRulesDto) {
    const staff = await this.prisma.staff.findFirst({
      where: { id: staffId, businessId },
    });

    if (!staff) {
      throw new NotFoundException('Staff member not found in your business');
    }

    return this.prisma.$transaction(async (tx: any) => {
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

  async createException(businessId: string, dto: CreateExceptionDto) {
    if (dto.staffId) {
      const staff = await this.prisma.staff.findFirst({
        where: { id: dto.staffId, businessId },
      });
      if (!staff) {
        throw new NotFoundException('Staff member not found in your business');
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

  async deleteException(businessId: string, id: string) {
    const exception = await this.prisma.availabilityException.findFirst({
      where: { id, businessId },
    });

    if (!exception) {
      throw new NotFoundException('Availability exception not found');
    }

    return this.prisma.availabilityException.delete({
      where: { id },
    });
  }

  /**
   * Authoritative calculation of public slots for a requested date and service
   */
  async getPublicAvailability(slug: string, query: QueryPublicAvailabilityDto) {
    const business = await this.prisma.business.findUnique({
      where: { slug, status: 'ACTIVE' },
    });

    if (!business) {
      throw new NotFoundException(`Business "${slug}" not found or inactive`);
    }

    const service = await this.prisma.service.findFirst({
      where: { id: query.serviceId, businessId: business.id, status: 'ACTIVE' },
    });

    if (!service) {
      throw new NotFoundException('Selected service not found or inactive');
    }

    // Determine target staff members
    let candidateStaffIds: string[] = [];

    if (query.staffId) {
      const staff = await this.prisma.staff.findFirst({
        where: { id: query.staffId, businessId: business.id, status: 'ACTIVE' },
        include: { staffServices: true },
      });

      if (!staff || !staff.staffServices.some((ss) => ss.serviceId === service.id)) {
        throw new BadRequestException('Selected staff member cannot perform this service');
      }

      candidateStaffIds = [staff.id];
    } else {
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

    // Parse requested date
    // Date string: "YYYY-MM-DD"
    const [yearStr, monthStr, dayStr] = query.date.split('-');
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10) - 1;
    const day = parseInt(dayStr, 10);
    const targetDateObj = new Date(Date.UTC(year, month, day));
    const dayOfWeek = targetDateObj.getUTCDay(); // 0 = Sunday, 6 = Saturday

    // Check whole business exceptions for this date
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

    if (
      businessException &&
      (businessException.type === ExceptionType.BUSINESS_CLOSURE ||
        businessException.type === ExceptionType.HOLIDAY) &&
      !businessException.startTime
    ) {
      // Whole business closed on this date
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

    // Fetch business hours for this day of week
    const businessHours = await this.prisma.businessHours.findMany({
      where: { businessId: business.id, dayOfWeek },
    });

    if (businessHours.length === 0) {
      // Business not open on this day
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

    // Fetch staff info, availability rules, exceptions, and existing appointments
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

    const slotMap = new Map<string, { startAt: string; endAt: string; startTimeFormatted: string; endTimeFormatted: string; staff: { id: string; name: string }[] }>();

    const durationMs = service.durationMinutes * 60 * 1000;
    const stepMinutes = Math.min(30, service.durationMinutes);
    const stepMs = stepMinutes * 60 * 1000;

    for (const staff of staffMembers) {
      // Check if staff has whole-day unavailability
      const staffExc = staff.availabilityExceptions.find(
        (e) => e.type === ExceptionType.STAFF_UNAVAILABLE && !e.startTime,
      );
      if (staffExc) {
        continue;
      }

      // Determine working intervals for this staff
      const rules = staff.availabilityRules.length > 0 ? staff.availabilityRules : businessHours;

      for (const rule of rules) {
        const [startH, startM] = rule.startTime.split(':').map((v) => parseInt(v, 10));
        const [endH, endM] = rule.endTime.split(':').map((v) => parseInt(v, 10));

        const windowStart = new Date(Date.UTC(year, month, day, startH, startM, 0)).getTime();
        const windowEnd = new Date(Date.UTC(year, month, day, endH, endM, 0)).getTime();

        for (let slotStart = windowStart; slotStart + durationMs <= windowEnd; slotStart += stepMs) {
          const slotEnd = slotStart + durationMs;

          // Check against existing staff appointments
          const hasConflict = staff.appointments.some((appt) => {
            const apptStart = new Date(appt.startAt).getTime();
            const apptEnd = new Date(appt.endAt).getTime();
            // Conflict if slotStart < apptEnd && slotEnd > apptStart
            return slotStart < apptEnd && slotEnd > apptStart;
          });

          if (hasConflict) {
            continue;
          }

          // Format times
          const slotStartDate = new Date(slotStart);
          const slotEndDate = new Date(slotEnd);
          const startIso = slotStartDate.toISOString();
          const endIso = slotEndDate.toISOString();

          const formatTime = (d: Date) => {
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
          } else {
            slotMap.get(key)!.staff.push({ id: staff.id, name: staff.name });
          }
        }
      }
    }

    const sortedSlots = Array.from(slotMap.values()).sort(
      (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
    );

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
}
