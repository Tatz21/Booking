import { AuthService } from './auth.service';
import type { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { RegisterBusinessDto } from './dto/register-business.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterBusinessDto): Promise<any>;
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
