import { AppointmentStatus, PaymentStatus } from '@prisma/client';
export declare class CreatePublicBookingDto {
    serviceId: string;
    staffId?: string;
    startAt: string;
    customerName: string;
    customerEmail?: string;
    customerPhone?: string;
    customerNotes?: string;
}
export declare class QueryAppointmentsDto {
    dateFrom?: string;
    dateTo?: string;
    staffId?: string;
    status?: AppointmentStatus;
    page?: number;
    limit?: number;
    get skip(): number;
}
export declare class UpdateAppointmentStatusDto {
    status: AppointmentStatus;
    paymentStatus?: PaymentStatus;
}
export declare class CancelAppointmentDto {
    reason?: string;
}
