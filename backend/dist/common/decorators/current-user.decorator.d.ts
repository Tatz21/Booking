import { MembershipRole } from '@prisma/client';
export interface AuthenticatedUser {
    id: string;
    authUserId: string;
    email: string | null;
    phone: string | null;
    businessId?: string;
    role?: MembershipRole;
}
export declare const CurrentUser: (...dataOrPipes: (keyof AuthenticatedUser | import("@nestjs/common").PipeTransform<any, any> | import("@nestjs/common").Type<import("@nestjs/common").PipeTransform<any, any>> | undefined)[]) => ParameterDecorator;
