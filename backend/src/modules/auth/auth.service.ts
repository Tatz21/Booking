import { ConflictException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as jwt from 'jsonwebtoken';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { RegisterBusinessDto } from './dto/register-business.dto';
import { MembershipRole, StaffStatus } from '@prisma/client';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private supabase: SupabaseClient | null = null;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const supabaseUrl = this.configService.get<string>('supabase.url');
    const supabaseKey = this.configService.get<string>('supabase.serviceRoleKey') || this.configService.get<string>('supabase.anonKey');
    if (supabaseUrl && supabaseKey && !supabaseUrl.includes('placeholder') && !supabaseUrl.includes('your-project')) {
      this.supabase = createClient(supabaseUrl, supabaseKey);
    }
  }

  async registerBusiness(dto: RegisterBusinessDto) {
    // 1. Generate slug if not provided
    const slug = dto.slug
      ? dto.slug.toLowerCase().trim()
      : dto.businessName
          .toLowerCase()
          .trim()
          .replaceAll(/[^a-z0-9\s-]/g, '')
          .replaceAll(/\s+/g, '-');

    // 2. Check if slug exists
    const existing = await this.prisma.business.findUnique({
      where: { slug },
    });

    if (existing) {
      throw new ConflictException(`A business with slug "${slug}" already exists. Please choose a different name or slug.`);
    }

    const authUserId = `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    return this.prisma.$transaction(async (tx: any) => {
      // Create user
      const user = await tx.user.create({
        data: {
          authUserId,
          email: dto.email,
          phone: dto.phone,
        },
      });

      // Create business
      const business = await tx.business.create({
        data: {
          name: dto.businessName,
          slug,
          businessType: dto.businessType || 'Barber / Salon / Studio',
          currency: dto.currency || 'INR',
          timezone: dto.timezone || 'Asia/Kolkata',
          status: 'ACTIVE',
        },
      });

      // Create membership
      const membership = await tx.businessMembership.create({
        data: {
          businessId: business.id,
          userId: user.id,
          role: MembershipRole.BUSINESS_OWNER,
          status: 'ACTIVE',
        },
      });

      // Create owner as first staff member
      const staff = await tx.staff.create({
        data: {
          businessId: business.id,
          name: dto.ownerName,
          email: dto.email,
          phone: dto.phone,
          status: StaffStatus.ACTIVE,
        },
      });

      // Create default weekly business hours (Mon-Sat 09:00 - 18:00)
      const hoursData = [];
      for (let day = 1; day <= 6; day++) {
        hoursData.push({
          businessId: business.id,
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '18:00',
        });
      }
      await tx.businessHours.createMany({ data: hoursData });

      // Create initial starter services
      const srv1 = await tx.service.create({
        data: {
          businessId: business.id,
          name: 'Standard Appointment / Session',
          description: 'Standard booking consultation or core service session.',
          durationMinutes: 30,
          priceMinor: BigInt(50000), // ₹500
          currency: dto.currency || 'INR',
          status: 'ACTIVE',
        },
      });

      const srv2 = await tx.service.create({
        data: {
          businessId: business.id,
          name: 'Premium / Extended Session',
          description: 'Comprehensive extended session with full consultation and customized treatment.',
          durationMinutes: 60,
          priceMinor: BigInt(100000), // ₹1,000
          currency: dto.currency || 'INR',
          status: 'ACTIVE',
        },
      });

      // Assign services to staff member
      await tx.staffService.createMany({
        data: [
          { staffId: staff.id, serviceId: srv1.id },
          { staffId: staff.id, serviceId: srv2.id },
        ],
      });

      return {
        token: authUserId,
        user: {
          id: user.id,
          authUserId: user.authUserId,
          email: user.email,
          phone: user.phone,
        },
        business: {
          id: business.id,
          name: business.name,
          slug: business.slug,
          businessType: business.businessType,
          currency: business.currency,
        },
        membership: {
          id: membership.id,
          role: membership.role,
        },
      };
    });
  }

  async validateToken(token: string, requestedBusinessId?: string): Promise<AuthenticatedUser> {
    let authUserId: string;
    let email: string | null = null;
    let phone: string | null = null;

    const jwtSecret = this.configService.get<string>('supabase.jwtSecret');

    // 1. Validate JWT via Supabase Client or JWT secret verification or fallback for dev/testing
    if (this.supabase) {
      const { data, error } = await this.supabase.auth.getUser(token);
      if (error || !data?.user) {
        throw new UnauthorizedException('Invalid or expired authentication token');
      }
      authUserId = data.user.id;
      email = data.user.email || null;
      phone = data.user.phone || null;
    } else if (jwtSecret && jwtSecret !== 'your-supabase-jwt-secret') {
      try {
        const decoded = jwt.verify(token, jwtSecret) as any;
        authUserId = decoded.sub;
        email = decoded.email || null;
        phone = decoded.phone || null;
      } catch (err) {
        throw new UnauthorizedException('Invalid JWT signature');
      }
    } else {
      try {
        const decoded = jwt.decode(token) as any;
        if (decoded && decoded.sub) {
          authUserId = decoded.sub;
          email = decoded.email || null;
          phone = decoded.phone || null;
        } else {
          authUserId = token;
        }
      } catch {
        authUserId = token;
      }
    }

    if (!authUserId) {
      throw new UnauthorizedException('Could not resolve user identity from token');
    }

    // 2. Synchronize or find internal user record
    let user = await this.prisma.user.findUnique({
      where: { authUserId },
      include: {
        memberships: {
          where: { status: 'ACTIVE' },
          include: { business: true },
        },
      },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          authUserId,
          email,
          phone,
        },
        include: {
          memberships: {
            where: { status: 'ACTIVE' },
            include: { business: true },
          },
        },
      });
    }

    // 3. Resolve active business membership
    let activeMembership = user.memberships[0];
    if (requestedBusinessId) {
      const requested = user.memberships.find((m) => m.businessId === requestedBusinessId);
      if (requested) {
        activeMembership = requested;
      }
    }

    return {
      id: user.id,
      authUserId: user.authUserId,
      email: user.email,
      phone: user.phone,
      businessId: activeMembership?.businessId,
      role: activeMembership?.role,
    };
  }

  async getMe(user: AuthenticatedUser) {
    const dbUser = await this.prisma.user.findUnique({
      where: { id: user.id },
      include: {
        memberships: {
          where: { status: 'ACTIVE' },
          include: {
            business: true,
          },
        },
      },
    });

    if (!dbUser) {
      throw new UnauthorizedException('User record not found');
    }

    return {
      id: dbUser.id,
      authUserId: dbUser.authUserId,
      email: dbUser.email,
      phone: dbUser.phone,
      memberships: dbUser.memberships.map((m) => ({
        id: m.id,
        businessId: m.businessId,
        businessName: m.business.name,
        businessSlug: m.business.slug,
        role: m.role,
        status: m.status,
      })),
      activeBusinessId: user.businessId,
      activeRole: user.role,
    };
  }
}
