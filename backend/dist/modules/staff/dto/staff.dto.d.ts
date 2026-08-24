import { StaffStatus } from '@prisma/client';
export declare class CreateStaffDto {
    name: string;
    email?: string;
    phone?: string;
    serviceIds?: string[];
}
export declare class UpdateStaffDto {
    name?: string;
    email?: string;
    phone?: string;
    status?: StaffStatus;
    serviceIds?: string[];
}
