import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBusinessDto, UpdateBusinessDto } from './dto/business.dto';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { BusinessStatus, MembershipRole, MembershipStatus } from '@prisma/client';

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
          status: BusinessStatus.ACTIVE,
        },
      });

      // 2. Create Owner Membership
      await tx.businessMembership.create({
        data: {
          businessId: business.id,
          userId: user.id,
          role: MembershipRole.BUSINESS_OWNER,
          status: MembershipStatus.ACTIVE,
        },
      });

      // 3. Create Default Working Hours (Mon - Sat 09:00 - 18:00)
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
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });

    if (!business) {
      throw new NotFoundException('Business tenant not found');
    }

    return this.prisma.business.update({
      where: { id: businessId },
      data: dto,
    });
  }

  async getPublicBySlug(slug: string) {
    const business = await this.prisma.business.findUnique({
      where: { slug, status: BusinessStatus.ACTIVE },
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
      throw new NotFoundException(`Business with slug "${slug}" not found or inactive`);
    }

    // Format services to flatten staff array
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
}
