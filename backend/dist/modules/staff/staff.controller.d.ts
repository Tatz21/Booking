import { StaffService } from './staff.service';
import { CreateStaffDto, UpdateStaffDto } from './dto/staff.dto';
export declare class StaffController {
    private readonly staffService;
    constructor(staffService: StaffService);
    findAll(businessId: string): Promise<({
        staffServices: ({
            service: {
                id: string;
                businessId: string;
                description: string | null;
                currency: string;
                name: string;
                status: import(".prisma/client").$Enums.ServiceStatus;
                createdAt: Date;
                updatedAt: Date;
                durationMinutes: number;
                priceMinor: bigint;
            };
        } & {
            createdAt: Date;
            staffId: string;
            serviceId: string;
        })[];
        availabilityRules: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
            staffId: string;
        }[];
    } & {
        id: string;
        email: string | null;
        phone: string | null;
        businessId: string;
        name: string;
        status: import(".prisma/client").$Enums.StaffStatus;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
    })[]>;
    findOne(businessId: string, id: string): Promise<{
        staffServices: ({
            service: {
                id: string;
                businessId: string;
                description: string | null;
                currency: string;
                name: string;
                status: import(".prisma/client").$Enums.ServiceStatus;
                createdAt: Date;
                updatedAt: Date;
                durationMinutes: number;
                priceMinor: bigint;
            };
        } & {
            createdAt: Date;
            staffId: string;
            serviceId: string;
        })[];
        availabilityRules: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
            staffId: string;
        }[];
        availabilityExceptions: {
            id: string;
            businessId: string;
            type: import(".prisma/client").$Enums.ExceptionType;
            createdAt: Date;
            startTime: string | null;
            endTime: string | null;
            staffId: string | null;
            date: Date;
            reason: string | null;
        }[];
    } & {
        id: string;
        email: string | null;
        phone: string | null;
        businessId: string;
        name: string;
        status: import(".prisma/client").$Enums.StaffStatus;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
    }>;
    create(businessId: string, dto: CreateStaffDto): Promise<any>;
    update(businessId: string, id: string, dto: UpdateStaffDto): Promise<any>;
    deactivate(businessId: string, id: string): Promise<{
        id: string;
        email: string | null;
        phone: string | null;
        businessId: string;
        name: string;
        status: import(".prisma/client").$Enums.StaffStatus;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
    }>;
}
