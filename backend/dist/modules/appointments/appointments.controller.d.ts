import { AppointmentsService } from './appointments.service';
import { CreatePublicBookingDto, QueryAppointmentsDto, UpdateAppointmentStatusDto, CancelAppointmentDto } from './dto/appointment.dto';
export declare class AppointmentsController {
    private readonly appointmentsService;
    constructor(appointmentsService: AppointmentsService);
    createPublicBooking(slug: string, dto: CreatePublicBookingDto): Promise<any>;
    findAll(businessId: string, query: QueryAppointmentsDto): Promise<{
        items: ({
            staff: {
                id: string;
                name: string;
            };
            service: {
                id: string;
                name: string;
                durationMinutes: number;
            };
            customer: {
                id: string;
                email: string | null;
                phone: string | null;
                name: string;
            };
            payments: {
                id: string;
                businessId: string;
                currency: string;
                status: import(".prisma/client").$Enums.PaymentRecordStatus;
                createdAt: Date;
                updatedAt: Date;
                appointmentId: string;
                provider: import(".prisma/client").$Enums.PaymentProvider;
                providerOrderId: string;
                providerPaymentId: string | null;
                amountMinor: bigint;
            }[];
        } & {
            id: string;
            businessId: string;
            currency: string;
            status: import(".prisma/client").$Enums.AppointmentStatus;
            createdAt: Date;
            updatedAt: Date;
            priceMinor: bigint;
            customerId: string;
            staffId: string;
            serviceId: string;
            startAt: Date;
            endAt: Date;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            customerNotes: string | null;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(businessId: string, id: string): Promise<{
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
        };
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
        customer: {
            id: string;
            email: string | null;
            phone: string | null;
            businessId: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
        };
        payments: {
            id: string;
            businessId: string;
            currency: string;
            status: import(".prisma/client").$Enums.PaymentRecordStatus;
            createdAt: Date;
            updatedAt: Date;
            appointmentId: string;
            provider: import(".prisma/client").$Enums.PaymentProvider;
            providerOrderId: string;
            providerPaymentId: string | null;
            amountMinor: bigint;
        }[];
        notifications: {
            id: string;
            businessId: string;
            type: import(".prisma/client").$Enums.NotificationType;
            status: import(".prisma/client").$Enums.NotificationStatus;
            createdAt: Date;
            appointmentId: string;
            recipient: string;
            channel: import(".prisma/client").$Enums.NotificationChannel;
            providerMessageId: string | null;
            sentAt: Date | null;
        }[];
    } & {
        id: string;
        businessId: string;
        currency: string;
        status: import(".prisma/client").$Enums.AppointmentStatus;
        createdAt: Date;
        updatedAt: Date;
        priceMinor: bigint;
        customerId: string;
        staffId: string;
        serviceId: string;
        startAt: Date;
        endAt: Date;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        customerNotes: string | null;
    }>;
    updateStatus(businessId: string, id: string, dto: UpdateAppointmentStatusDto): Promise<{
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
        };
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
        customer: {
            id: string;
            email: string | null;
            phone: string | null;
            businessId: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
        businessId: string;
        currency: string;
        status: import(".prisma/client").$Enums.AppointmentStatus;
        createdAt: Date;
        updatedAt: Date;
        priceMinor: bigint;
        customerId: string;
        staffId: string;
        serviceId: string;
        startAt: Date;
        endAt: Date;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        customerNotes: string | null;
    }>;
    cancel(businessId: string, id: string, dto: CancelAppointmentDto): Promise<{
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
        };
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
        customer: {
            id: string;
            email: string | null;
            phone: string | null;
            businessId: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
        businessId: string;
        currency: string;
        status: import(".prisma/client").$Enums.AppointmentStatus;
        createdAt: Date;
        updatedAt: Date;
        priceMinor: bigint;
        customerId: string;
        staffId: string;
        serviceId: string;
        startAt: Date;
        endAt: Date;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        customerNotes: string | null;
    }>;
}
