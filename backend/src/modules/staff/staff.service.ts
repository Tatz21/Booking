import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateStaffDto, UpdateStaffDto } from './dto/staff.dto';
import { StaffStatus } from '@prisma/client';

@Injectable()
export class StaffService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(businessId: string) {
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

  async findOne(businessId: string, id: string) {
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
      throw new NotFoundException(`Staff member with ID "${id}" not found`);
    }

    return staff;
  }

  async create(businessId: string, dto: CreateStaffDto) {
    // If serviceIds provided, ensure all services belong to this business
    if (dto.serviceIds && dto.serviceIds.length > 0) {
      const servicesCount = await this.prisma.service.count({
        where: {
          id: { in: dto.serviceIds },
          businessId,
        },
      });

      if (servicesCount !== dto.serviceIds.length) {
        throw new BadRequestException('One or more selected services do not belong to your business');
      }
    }

    return this.prisma.$transaction(async (tx: any) => {
      // 1. Create Staff
      const staff = await tx.staff.create({
        data: {
          businessId,
          name: dto.name,
          email: dto.email,
          phone: dto.phone,
          status: StaffStatus.ACTIVE,
        },
      });

      // 2. Link services
      if (dto.serviceIds && dto.serviceIds.length > 0) {
        await tx.staffService.createMany({
          data: dto.serviceIds.map((serviceId) => ({
            staffId: staff.id,
            serviceId,
          })),
        });
      }

      // 3. Inherit default business hours as availability rules (e.g. Mon-Sat 09:00-18:00)
      const businessHours = await tx.businessHours.findMany({
        where: { businessId },
      });

      if (businessHours.length > 0) {
        await tx.availabilityRule.createMany({
          data: businessHours.map((bh: any) => ({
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

  async update(businessId: string, id: string, dto: UpdateStaffDto) {
    await this.findOne(businessId, id);

    if (dto.serviceIds && dto.serviceIds.length > 0) {
      const servicesCount = await this.prisma.service.count({
        where: {
          id: { in: dto.serviceIds },
          businessId,
        },
      });

      if (servicesCount !== dto.serviceIds.length) {
        throw new BadRequestException('One or more selected services do not belong to your business');
      }
    }

    return this.prisma.$transaction(async (tx: any) => {
      // 1. Update Staff details
      await tx.staff.update({
        where: { id },
        data: {
          name: dto.name,
          email: dto.email,
          phone: dto.phone,
          status: dto.status,
        },
      });

      // 2. Update service links if provided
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

  async deactivate(businessId: string, id: string) {
    await this.findOne(businessId, id);

    return this.prisma.staff.update({
      where: { id },
      data: { status: StaffStatus.INACTIVE },
    });
  }
}
