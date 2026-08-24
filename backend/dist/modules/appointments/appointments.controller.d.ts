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
            payments: {
                status: import(".prisma/client").$Enums.PaymentRecordStatus;
                id: string;
                currency: string;
                createdAt: Date;
                updatedAt: Date;
                businessId: string;
                appointmentId: string;
                provider: import(".prisma/client").$Enums.PaymentProvider;
                providerOrderId: string;
                providerPaymentId: string | null;
                amountMinor: bigint;
            }[];
            service: {
                id: string;
                name: string;
                durationMinutes: number;
            };
            customer: {
                id: string;
                name: string;
                email: string | null;
                phone: string | null;
            };
        } & {
            serviceId: string;
            staffId: string;
            startAt: Date;
            customerNotes: string | null;
            status: import(".prisma/client").$Enums.AppointmentStatus;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            id: string;
            currency: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            priceMinor: bigint;
            customerId: string;
            endAt: Date;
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
            status: import(".prisma/client").$Enums.StaffStatus;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            userId: string | null;
            email: string | null;
            phone: string | null;
        };
        payments: {
            status: import(".prisma/client").$Enums.PaymentRecordStatus;
            id: string;
            currency: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            appointmentId: string;
            provider: import(".prisma/client").$Enums.PaymentProvider;
            providerOrderId: string;
            providerPaymentId: string | null;
            amountMinor: bigint;
        }[];
        notifications: {
            type: import(".prisma/client").$Enums.NotificationType;
            status: import(".prisma/client").$Enums.NotificationStatus;
            id: string;
            createdAt: Date;
            businessId: string;
            appointmentId: string;
            recipient: string;
            channel: import(".prisma/client").$Enums.NotificationChannel;
            providerMessageId: string | null;
            sentAt: Date | null;
        }[];
        service: {
            description: string | null;
            status: import(".prisma/client").$Enums.ServiceStatus;
            id: string;
            name: string;
            currency: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            durationMinutes: number;
            priceMinor: bigint;
        };
        customer: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            email: string | null;
            phone: string | null;
        };
    } & {
        serviceId: string;
        staffId: string;
        startAt: Date;
        customerNotes: string | null;
        status: import(".prisma/client").$Enums.AppointmentStatus;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        id: string;
        currency: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        priceMinor: bigint;
        customerId: string;
        endAt: Date;
    }>;
    updateStatus(businessId: string, id: string, dto: UpdateAppointmentStatusDto): Promise<{
        staff: {
            status: import(".prisma/client").$Enums.StaffStatus;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            userId: string | null;
            email: string | null;
            phone: string | null;
        };
        service: {
            description: string | null;
            status: import(".prisma/client").$Enums.ServiceStatus;
            id: string;
            name: string;
            currency: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            durationMinutes: number;
            priceMinor: bigint;
        };
        customer: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            email: string | null;
            phone: string | null;
        };
    } & {
        serviceId: string;
        staffId: string;
        startAt: Date;
        customerNotes: string | null;
        status: import(".prisma/client").$Enums.AppointmentStatus;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        id: string;
        currency: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        priceMinor: bigint;
        customerId: string;
        endAt: Date;
    }>;
    cancel(businessId: string, id: string, dto: CancelAppointmentDto): Promise<{
        staff: {
            status: import(".prisma/client").$Enums.StaffStatus;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            userId: string | null;
            email: string | null;
            phone: string | null;
        };
        service: {
            description: string | null;
            status: import(".prisma/client").$Enums.ServiceStatus;
            id: string;
            name: string;
            currency: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            durationMinutes: number;
            priceMinor: bigint;
        };
        customer: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            email: string | null;
            phone: string | null;
        };
    } & {
        serviceId: string;
        staffId: string;
        startAt: Date;
        customerNotes: string | null;
        status: import(".prisma/client").$Enums.AppointmentStatus;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        id: string;
        currency: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        priceMinor: bigint;
        customerId: string;
        endAt: Date;
    }>;
}
