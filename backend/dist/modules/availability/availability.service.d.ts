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
            dayOfWeek: number;
            startTime: string;
            endTime: string;
            id: string;
            businessId: string;
            createdAt: Date;
            updatedAt: Date;
        }[];
        exceptions: ({
            staff: {
                id: string;
                businessId: string;
                createdAt: Date;
                updatedAt: Date;
                name: string;
                userId: string | null;
                email: string | null;
                phone: string | null;
                status: import(".prisma/client").$Enums.StaffStatus;
            } | null;
        } & {
            startTime: string | null;
            endTime: string | null;
            type: import(".prisma/client").$Enums.ExceptionType;
            staffId: string | null;
            date: Date;
            reason: string | null;
            id: string;
            businessId: string;
            createdAt: Date;
        })[];
        staffAvailability: {
            staffId: string;
            staffName: string;
            rules: {
                dayOfWeek: number;
                startTime: string;
                endTime: string;
                staffId: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
            }[];
        }[];
    }>;
    setBusinessHours(businessId: string, dto: SetBusinessHoursDto): Promise<any>;
    setStaffRules(businessId: string, staffId: string, dto: SetStaffAvailabilityRulesDto): Promise<any>;
    createException(businessId: string, dto: CreateExceptionDto): Promise<{
        startTime: string | null;
        endTime: string | null;
        type: import(".prisma/client").$Enums.ExceptionType;
        staffId: string | null;
        date: Date;
        reason: string | null;
        id: string;
        businessId: string;
        createdAt: Date;
    }>;
    deleteException(businessId: string, id: string): Promise<{
        startTime: string | null;
        endTime: string | null;
        type: import(".prisma/client").$Enums.ExceptionType;
        staffId: string | null;
        date: Date;
        reason: string | null;
        id: string;
        businessId: string;
        createdAt: Date;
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
