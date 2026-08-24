import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BusinessStatus } from '@prisma/client';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async listBusinesses(query: PaginationDto) {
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

  async listUsers(query: PaginationDto) {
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

  async listAppointments(query: PaginationDto) {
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

  async updateBusinessStatus(id: string, status: BusinessStatus) {
    const business = await this.prisma.business.findUnique({
      where: { id },
    });

    if (!business) {
      throw new NotFoundException('Business not found');
    }

    return this.prisma.business.update({
      where: { id },
      data: { status },
    });
  }
}
