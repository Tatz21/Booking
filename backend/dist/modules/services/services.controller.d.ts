import { ServicesService } from './services.service';
import { CreateServiceDto, UpdateServiceDto } from './dto/service.dto';
export declare class ServicesController {
    private readonly servicesService;
    constructor(servicesService: ServicesService);
    findAll(businessId: string): Promise<({
        staffServices: ({
            staff: {
                id: string;
                name: string;
                status: import(".prisma/client").$Enums.StaffStatus;
            };
        } & {
            createdAt: Date;
            staffId: string;
            serviceId: string;
        })[];
    } & {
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
    })[]>;
    findOne(businessId: string, id: string): Promise<{
        staffServices: ({
            staff: {
                id: string;
                name: string;
                status: import(".prisma/client").$Enums.StaffStatus;
            };
        } & {
            createdAt: Date;
            staffId: string;
            serviceId: string;
        })[];
    } & {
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
    }>;
    create(businessId: string, dto: CreateServiceDto): Promise<{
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
    }>;
    update(businessId: string, id: string, dto: UpdateServiceDto): Promise<{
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
    }>;
    deactivate(businessId: string, id: string): Promise<{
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
    }>;
}
