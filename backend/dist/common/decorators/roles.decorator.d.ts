import { MembershipRole } from '@prisma/client';
export declare const IS_PUBLIC_KEY = "isPublic";
export declare const Public: () => import("@nestjs/common").CustomDecorator<string>;
export declare const ROLES_KEY = "roles";
export declare const Roles: (...roles: MembershipRole[]) => import("@nestjs/common").CustomDecorator<string>;
