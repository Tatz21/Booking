import { StaffService } from './staff.service';
import { CreateStaffDto, UpdateStaffDto } from './dto/staff.dto';
export declare class StaffController {
    private readonly staffService;
    constructor(staffService: StaffService);
    findAll(businessId: string): Promise<({
        staffServices: ({
            service: {
                description: string | null;
                name: string;
                status: import(".prisma/client").$Enums.ServiceStatus;
                id: string;
                businessId: string;
                createdAt: Date;
                updatedAt: Date;
                durationMinutes: number;
                priceMinor: bigint;
                currency: string;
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
            staffId: string;
            startTime: string;
            endTime: string;
        }[];
    } & {
        name: string;
        email: string | null;
        phone: string | null;
        status: import(".prisma/client").$Enums.StaffStatus;
        id: string;
        businessId: string;
        userId: string | null;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    findOne(businessId: string, id: string): Promise<{
        staffServices: ({
            service: {
                description: string | null;
                name: string;
                status: import(".prisma/client").$Enums.ServiceStatus;
                id: string;
                businessId: string;
                createdAt: Date;
                updatedAt: Date;
                durationMinutes: number;
                priceMinor: bigint;
                currency: string;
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
            staffId: string;
            startTime: string;
            endTime: string;
        }[];
        availabilityExceptions: {
            type: import(".prisma/client").$Enums.ExceptionType;
            id: string;
            businessId: string;
            createdAt: Date;
            date: Date;
            staffId: string | null;
            startTime: string | null;
            endTime: string | null;
            reason: string | null;
        }[];
    } & {
        name: string;
        email: string | null;
        phone: string | null;
        status: import(".prisma/client").$Enums.StaffStatus;
        id: string;
        businessId: string;
        userId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    create(businessId: string, dto: CreateStaffDto): Promise<any>;
    update(businessId: string, id: string, dto: UpdateStaffDto): Promise<any>;
    deactivate(businessId: string, id: string): Promise<{
        name: string;
        email: string | null;
        phone: string | null;
        status: import(".prisma/client").$Enums.StaffStatus;
        id: string;
        businessId: string;
        userId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
