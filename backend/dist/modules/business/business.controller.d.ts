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
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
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
    update(businessId: string, dto: UpdateBusinessDto): Promise<{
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
    getPublicBySlug(slug: string): Promise<{
        services: {
            id: string;
            name: string;
            description: string | null;
            durationMinutes: number;
            priceMinor: bigint;
            currency: string;
            staff: {
                id: string;
                name: string;
            }[];
        }[];
        staff: {
            id: string;
            name: string;
        }[];
        businessHours: {
            dayOfWeek: number;
            startTime: string;
            endTime: string;
        }[];
        id: string;
        name: string;
        slug: string;
        businessType: string;
        description: string | null;
        timezone: string;
        currency: string;
    }>;
}
