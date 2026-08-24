import { ServiceStatus } from '@prisma/client';
export declare class CreateServiceDto {
    name: string;
    description?: string;
    durationMinutes: number;
    priceMinor: number;
    currency?: string;
}
export declare class UpdateServiceDto {
    name?: string;
    description?: string;
    durationMinutes?: number;
    priceMinor?: number;
    currency?: string;
    status?: ServiceStatus;
}
