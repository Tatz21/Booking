import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateServiceDto, UpdateServiceDto } from './dto/service.dto';
import { ServiceStatus } from '@prisma/client';

@Injectable()
export class ServicesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(businessId: string) {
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

  async findOne(businessId: string, id: string) {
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
      throw new NotFoundException(`Service with ID "${id}" not found`);
    }

    return service;
  }

  async create(businessId: string, dto: CreateServiceDto) {
    return this.prisma.service.create({
      data: {
        businessId,
        name: dto.name,
        description: dto.description,
        durationMinutes: dto.durationMinutes,
        priceMinor: BigInt(dto.priceMinor),
        currency: dto.currency || 'INR',
        status: ServiceStatus.ACTIVE,
      },
    });
  }

  async update(businessId: string, id: string, dto: UpdateServiceDto) {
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

  async deactivate(businessId: string, id: string) {
    await this.findOne(businessId, id);

    return this.prisma.service.update({
      where: { id },
      data: { status: ServiceStatus.INACTIVE },
    });
  }
}
