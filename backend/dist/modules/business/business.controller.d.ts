import { BusinessService } from './business.service';
import { CreateBusinessDto, UpdateBusinessDto } from './dto/business.dto';
import type { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
export declare class BusinessController {
    private readonly businessService;
    constructor(businessService: BusinessService);
    create(user: AuthenticatedUser, dto: CreateBusinessDto): Promise<any>;
    getMyBusiness(businessId: string): Promise<{
        businessHours: {
            id: string;
            businessId: string;
            createdAt: Date;
            updatedAt: Date;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
        }[];
        _count: {
            staff: number;
            services: number;
            customers: number;
            appointments: number;
        };
    } & {
        id: string;
        description: string | null;
        slug: string;
        businessType: string;
        currency: string;
        timezone: string;
        name: string;
        status: import(".prisma/client").$Enums.BusinessStatus;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getAnalytics(businessId: string): Promise<{
        kpis: {
            totalBookings: number;
            confirmedCount: number;
            completedCount: number;
            cancelledCount: number;
            totalRevenue: number;
            totalClients: number;
        };
        peakHours: {
            timeSlot: string;
            clientCount: number;
            percentage: number;
        }[];
        staffPerformance: {
            name: string;
            clients: number;
            revenueMinor: number;
        }[];
        topServices: {
            name: string;
            bookings: number;
            revenueMinor: number;
        }[];
    }>;
    update(businessId: string, dto: UpdateBusinessDto): Promise<{
        id: string;
        description: string | null;
        slug: string;
        businessType: string;
        currency: string;
        timezone: string;
        name: string;
        status: import(".prisma/client").$Enums.BusinessStatus;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getPublicBySlug(slug: string): Promise<{
        services: {
            id: any;
            name: any;
            description: any;
            durationMinutes: any;
            priceMinor: any;
            currency: any;
            staff: any;
        }[];
        staff: {
            id: string;
            name: string;
        }[];
        businessHours: {
            id: string;
            businessId: string;
            createdAt: Date;
            updatedAt: Date;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
        }[];
        id: string;
        description: string | null;
        slug: string;
        businessType: string;
        currency: string;
        timezone: string;
        name: string;
        status: import(".prisma/client").$Enums.BusinessStatus;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
