import { PrismaService } from '../../prisma/prisma.service';
import { SetBusinessHoursDto, SetStaffAvailabilityRulesDto, CreateExceptionDto, QueryPublicAvailabilityDto } from './dto/availability.dto';
export interface CalculatedSlot {
    startAt: string;
    endAt: string;
    startTimeFormatted: string;
    endTimeFormatted: string;
    staff: {
        id: string;
        name: string;
    }[];
}
export declare class AvailabilityService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getBusinessAvailabilityConfig(businessId: string): Promise<{
        businessHours: {
            id: string;
            businessId: string;
            createdAt: Date;
            updatedAt: Date;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
        }[];
        exceptions: ({
            staff: {
                id: string;
                email: string | null;
                phone: string | null;
                businessId: string;
                name: string;
                status: import(".prisma/client").$Enums.StaffStatus;
                createdAt: Date;
                updatedAt: Date;
                userId: string | null;
            } | null;
        } & {
            id: string;
            businessId: string;
            type: import(".prisma/client").$Enums.ExceptionType;
            createdAt: Date;
            startTime: string | null;
            endTime: string | null;
            staffId: string | null;
            date: Date;
            reason: string | null;
        })[];
        staffAvailability: {
            staffId: string;
            staffName: string;
            rules: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                dayOfWeek: number;
                startTime: string;
                endTime: string;
                staffId: string;
            }[];
        }[];
    }>;
    setBusinessHours(businessId: string, dto: SetBusinessHoursDto): Promise<any>;
    setStaffRules(businessId: string, staffId: string, dto: SetStaffAvailabilityRulesDto): Promise<any>;
    createException(businessId: string, dto: CreateExceptionDto): Promise<{
        id: string;
        businessId: string;
        type: import(".prisma/client").$Enums.ExceptionType;
        createdAt: Date;
        startTime: string | null;
        endTime: string | null;
        staffId: string | null;
        date: Date;
        reason: string | null;
    }>;
    deleteException(businessId: string, id: string): Promise<{
        id: string;
        businessId: string;
        type: import(".prisma/client").$Enums.ExceptionType;
        createdAt: Date;
        startTime: string | null;
        endTime: string | null;
        staffId: string | null;
        date: Date;
        reason: string | null;
    }>;
    getPublicAvailability(slug: string, query: QueryPublicAvailabilityDto): Promise<{
        date: string;
        service: {
            id: string;
            name: string;
            durationMinutes: number;
            priceMinor: number;
            currency: string;
        };
        slots: {
            startAt: string;
            endAt: string;
            startTimeFormatted: string;
            endTimeFormatted: string;
            staff: {
                id: string;
                name: string;
            }[];
        }[];
    }>;
}
