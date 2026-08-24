import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { MembershipRole } from '@prisma/client';

export interface AuthenticatedUser {
  id: string; // Internal User UUID
  authUserId: string; // Supabase Auth UUID
  email: string | null;
  phone: string | null;
  businessId?: string; // Resolved active business tenant ID
  role?: MembershipRole; // User's role in active business
}

export const CurrentUser = createParamDecorator(
  (data: keyof AuthenticatedUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as AuthenticatedUser;
    return data ? user?.[data] : user;
  },
);
