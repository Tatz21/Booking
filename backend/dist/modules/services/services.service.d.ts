import { PrismaService } from '../../prisma/prisma.service';
import { CreateServiceDto, UpdateServiceDto } from './dto/service.dto';
export declare class ServicesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(businessId: string): Promise<({
        staffServices: ({
            staff: {
                id: string;
                status: import(".prisma/client").$Enums.StaffStatus;
                name: string;
            };
        } & {
            createdAt: Date;
            staffId: string;
            serviceId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ServiceStatus;
        name: string;
        businessId: string;
        description: string | null;
        currency: string;
        durationMinutes: number;
        priceMinor: bigint;
    })[]>;
    findOne(businessId: string, id: string): Promise<{
        staffServices: ({
            staff: {
                id: string;
                status: import(".prisma/client").$Enums.StaffStatus;
                name: string;
            };
        } & {
            createdAt: Date;
            staffId: string;
            serviceId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ServiceStatus;
        name: string;
        businessId: string;
        description: string | null;
        currency: string;
        durationMinutes: number;
        priceMinor: bigint;
    }>;
    create(businessId: string, dto: CreateServiceDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ServiceStatus;
        name: string;
        businessId: string;
        description: string | null;
        currency: string;
        durationMinutes: number;
        priceMinor: bigint;
    }>;
    update(businessId: string, id: string, dto: UpdateServiceDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ServiceStatus;
        name: string;
        businessId: string;
        description: string | null;
        currency: string;
        durationMinutes: number;
        priceMinor: bigint;
    }>;
    deactivate(businessId: string, id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ServiceStatus;
        name: string;
        businessId: string;
        description: string | null;
        currency: string;
        durationMinutes: number;
        priceMinor: bigint;
    }>;
}
