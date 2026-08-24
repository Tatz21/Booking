import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { RegisterBusinessDto } from './dto/register-business.dto';
export declare class AuthService {
    private readonly configService;
    private readonly prisma;
    private readonly logger;
    private supabase;
    constructor(configService: ConfigService, prisma: PrismaService);
    registerBusiness(dto: RegisterBusinessDto): Promise<any>;
    validateToken(token: string, requestedBusinessId?: string): Promise<AuthenticatedUser>;
    getMe(user: AuthenticatedUser): Promise<{
        id: string;
        authUserId: string;
        email: string | null;
        phone: string | null;
        memberships: {
            id: string;
            businessId: string;
            businessName: string;
            businessSlug: string;
            role: import(".prisma/client").$Enums.MembershipRole;
            status: import(".prisma/client").$Enums.MembershipStatus;
        }[];
        activeBusinessId: string | undefined;
        activeRole: import(".prisma/client").$Enums.MembershipRole | undefined;
    }>;
}
