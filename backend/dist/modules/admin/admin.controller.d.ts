import { AdminService } from './admin.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { BusinessStatus } from '@prisma/client';
export declare class UpdateBusinessStatusDto {
    status: BusinessStatus;
}
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    listBusinesses(query: PaginationDto): Promise<{
        items: ({
            _count: {
                staff: number;
                services: number;
                customers: number;
                appointments: number;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.BusinessStatus;
            name: string;
            slug: string;
            businessType: string;
            description: string | null;
            timezone: string;
            currency: string;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    listUsers(query: PaginationDto): Promise<{
        items: ({
            memberships: ({
                business: {
                    id: string;
                    name: string;
                    slug: string;
                };
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: import(".prisma/client").$Enums.MembershipStatus;
                businessId: string;
                userId: string;
                role: import(".prisma/client").$Enums.MembershipRole;
            })[];
        } & {
            id: string;
            authUserId: string;
            email: string | null;
            phone: string | null;
            createdAt: Date;
            updatedAt: Date;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    listAppointments(query: PaginationDto): Promise<{
        items: ({
            business: {
                id: string;
                name: string;
                slug: string;
            };
            staff: {
                id: string;
                name: string;
            };
            service: {
                id: string;
                name: string;
            };
            customer: {
                id: string;
                email: string | null;
                name: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.AppointmentStatus;
            businessId: string;
            currency: string;
            priceMinor: bigint;
            staffId: string;
            serviceId: string;
            customerId: string;
            startAt: Date;
            endAt: Date;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            customerNotes: string | null;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    updateBusinessStatus(id: string, dto: UpdateBusinessStatusDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.BusinessStatus;
        name: string;
        slug: string;
        businessType: string;
        description: string | null;
        timezone: string;
        currency: string;
    }>;
}
