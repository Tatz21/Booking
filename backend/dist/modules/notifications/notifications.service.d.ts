import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationType } from '@prisma/client';
export interface SendEmailPayload {
    businessId: string;
    appointmentId: string;
    recipient: string;
    subject: string;
    html: string;
    type: NotificationType;
}
export declare class NotificationsService {
    private readonly configService;
    private readonly prisma;
    private readonly logger;
    private resendClient;
    constructor(configService: ConfigService, prisma: PrismaService);
    sendEmail(payload: SendEmailPayload): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.NotificationStatus;
        businessId: string;
        type: import(".prisma/client").$Enums.NotificationType;
        appointmentId: string;
        recipient: string;
        channel: import(".prisma/client").$Enums.NotificationChannel;
        providerMessageId: string | null;
        sentAt: Date | null;
    }>;
    sendBookingConfirmation(appointmentId: string): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.NotificationStatus;
        businessId: string;
        type: import(".prisma/client").$Enums.NotificationType;
        appointmentId: string;
        recipient: string;
        channel: import(".prisma/client").$Enums.NotificationChannel;
        providerMessageId: string | null;
        sentAt: Date | null;
    } | null>;
}
