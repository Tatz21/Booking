import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { AuthenticatedUser } from '../decorators/current-user.decorator';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user as AuthenticatedUser;

    if (!user) {
      throw new ForbiddenException('Unauthenticated request');
    }

    if (user.role === 'PLATFORM_ADMIN') {
      return true;
    }

    if (!user.businessId) {
      throw new ForbiddenException('No active business tenant context associated with this user');
    }

    return true;
  }
}
