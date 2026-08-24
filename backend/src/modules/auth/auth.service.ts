import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as jwt from 'jsonwebtoken';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';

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
      // In development or when test mock token is passed
      try {
        const decoded = jwt.decode(token) as any;
        if (decoded && decoded.sub) {
          authUserId = decoded.sub;
          email = decoded.email || null;
          phone = decoded.phone || null;
        } else {
          // If raw UUID string was provided in dev tests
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
