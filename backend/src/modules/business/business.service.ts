import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBusinessDto, UpdateBusinessDto } from './dto/business.dto';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { MembershipRole } from '@prisma/client';

@Injectable()
export class BusinessService {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: AuthenticatedUser, dto: CreateBusinessDto) {
    const existing = await this.prisma.business.findUnique({
      where: { slug: dto.slug },
    });

    if (existing) {
      throw new ConflictException(`A business with slug "${dto.slug}" already exists`);
    }

    return this.prisma.$transaction(async (tx: any) => {
      // 1. Create Business
      const business = await tx.business.create({
        data: {
          name: dto.name,
          slug: dto.slug,
          businessType: dto.businessType,
          description: dto.description,
          timezone: dto.timezone || 'Asia/Kolkata',
          currency: dto.currency || 'INR',
        },
      });

      // 2. Create BusinessMembership assigning owner role
      const membership = await tx.businessMembership.create({
        data: {
          businessId: business.id,
          userId: user.id,
          role: MembershipRole.BUSINESS_OWNER,
        },
      });

      // 3. Populate default business hours (Monday - Saturday 09:00 to 18:00)
      const defaultHours = [];
      for (let day = 1; day <= 6; day++) {
        defaultHours.push({
          businessId: business.id,
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '18:00',
        });
      }

      await tx.businessHours.createMany({
        data: defaultHours,
      });

      return {
        ...business,
        membership: {
          id: membership.id,
          role: membership.role,
        },
      };
    });
  }

  async getMyBusiness(businessId: string) {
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
      throw new NotFoundException('Business tenant not found');
    }

    return business;
  }

  async update(businessId: string, dto: UpdateBusinessDto) {
    if (dto.slug) {
      const existing = await this.prisma.business.findFirst({
        where: {
          slug: dto.slug,
          NOT: { id: businessId },
        },
      });

      if (existing) {
        throw new ConflictException(`Slug "${dto.slug}" is already taken by another business`);
      }
    }

    return this.prisma.business.update({
      where: { id: businessId },
      data: dto,
    });
  }

  async getPublicBySlug(slug: string) {
    const business = await this.prisma.business.findUnique({
      where: {
        slug,
        status: 'ACTIVE',
      },
      include: {
        services: {
          where: { status: 'ACTIVE' },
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
        },
        businessHours: {
          orderBy: { dayOfWeek: 'asc' },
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
      throw new NotFoundException(`Business with slug "${slug}" not found or inactive`);
    }

    // Format services to flatten staff array
    const formattedServices = (business.services || []).map((s: any) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      durationMinutes: s.durationMinutes,
      priceMinor: s.priceMinor,
      currency: s.currency,
      staff: (s.staffServices || [])
        .filter((ss: any) => !ss.staff || ss.staff.status === 'ACTIVE')
        .map((ss: any) => ({ id: ss.staff?.id ?? ss.staffId, name: ss.staff?.name ?? 'Provider' })),
    }));

    return {
      ...business,
      services: formattedServices,
    };
  }

  async getAnalytics(businessId: string) {
    const appointments = await this.prisma.appointment.findMany({
      where: { businessId },
      include: {
        customer: true,
        staff: true,
        service: true,
      },
    });

    const totalBookings = appointments.length;
    const confirmedCount = appointments.filter((a) => a.status === 'CONFIRMED').length;
    const completedCount = appointments.filter((a) => a.status === 'COMPLETED').length;
    const cancelledCount = appointments.filter((a) => a.status === 'CANCELLED').length;

    let totalRevenueMinor = 0;
    const uniqueClients = new Set<string>();

    // Peak hours buckets
    const timeSlots = {
      'Morning (09:00 - 12:00)': 0,
      'Early Afternoon (12:00 - 15:00)': 0,
      'Late Afternoon (15:00 - 18:00)': 0,
      'Evening (18:00 - 21:00)': 0,
    };

    // Staff client counts
    const staffStats: { [key: string]: { name: string; clients: number; revenueMinor: number } } = {};

    // Service popularity
    const serviceStats: { [key: string]: { name: string; bookings: number; revenueMinor: number } } = {};

    for (const appt of appointments) {
      if (appt.status !== 'CANCELLED') {
        const price = Number(appt.priceMinor || 0);
        totalRevenueMinor += price;

        if (appt.customer?.id || appt.customer?.name) {
          uniqueClients.add(appt.customer?.id || appt.customer?.name);
        }

        // Calculate peak hour
        if (appt.startAt) {
          const date = new Date(appt.startAt);
          const hours = date.getUTCHours();
          if (hours >= 9 && hours < 12) {
            timeSlots['Morning (09:00 - 12:00)']++;
          } else if (hours >= 12 && hours < 15) {
            timeSlots['Early Afternoon (12:00 - 15:00)']++;
          } else if (hours >= 15 && hours < 18) {
            timeSlots['Late Afternoon (15:00 - 18:00)']++;
          } else if (hours >= 18 && hours < 21) {
            timeSlots['Evening (18:00 - 21:00)']++;
          }
        }

        // Staff stats
        if (appt.staff) {
          const sId = appt.staff.id;
          if (!staffStats[sId]) {
            staffStats[sId] = { name: appt.staff.name, clients: 0, revenueMinor: 0 };
          }
          staffStats[sId].clients++;
          staffStats[sId].revenueMinor += price;
        }

        // Service stats
        if (appt.service) {
          const srvId = appt.service.id;
          if (!serviceStats[srvId]) {
            serviceStats[srvId] = { name: appt.service.name, bookings: 0, revenueMinor: 0 };
          }
          serviceStats[srvId].bookings++;
          serviceStats[srvId].revenueMinor += price;
        }
      }
    }

    return {
      kpis: {
        totalBookings,
        confirmedCount,
        completedCount,
        cancelledCount,
        totalRevenue: totalRevenueMinor / 100,
        totalClients: uniqueClients.size,
      },
      peakHours: Object.entries(timeSlots).map(([slot, count]) => ({
        timeSlot: slot,
        clientCount: count,
        percentage: totalBookings > 0 ? Math.round((count / totalBookings) * 100) : 0,
      })),
      staffPerformance: Object.values(staffStats),
      topServices: Object.values(serviceStats).sort((a, b) => b.bookings - a.bookings),
    };
  }
}
