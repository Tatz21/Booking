import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationChannel, NotificationStatus, NotificationType } from '@prisma/client';

export interface SendEmailPayload {
  businessId: string;
  appointmentId: string;
  recipient: string;
  subject: string;
  html: string;
  type: NotificationType;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private resendClient: any = null;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const apiKey = this.configService.get<string>('resend.apiKey');
    if (apiKey && !apiKey.includes('placeholder')) {
      try {
        const { Resend } = require('resend');
        this.resendClient = new Resend(apiKey);
      } catch (err) {
        this.logger.warn(`Resend SDK initialization deferred: ${err.message}`);
      }
    }
  }

  async sendEmail(payload: SendEmailPayload) {
    let providerMessageId: string | null = null;
    let status: NotificationStatus = NotificationStatus.PENDING;

    const fromEmail = this.configService.get<string>('resend.emailFrom') || 'no-reply@bookingplatform.com';

    if (this.resendClient) {
      try {
        const result = await this.resendClient.emails.send({
          from: fromEmail,
          to: payload.recipient,
          subject: payload.subject,
          html: payload.html,
        });

        if (result.error) {
          status = NotificationStatus.FAILED;
          this.logger.error(`Resend email delivery failed: ${JSON.stringify(result.error)}`);
        } else {
          status = NotificationStatus.SENT;
          providerMessageId = result.data?.id || null;
        }
      } catch (err) {
        status = NotificationStatus.FAILED;
        this.logger.error(`Email dispatch error: ${err.message}`);
      }
    } else {
      // Local dev simulation
      this.logger.log(`[Notification Email Simulation] To: ${payload.recipient} | Subject: ${payload.subject}`);
      status = NotificationStatus.SENT;
      providerMessageId = `mock_msg_${Date.now()}`;
    }

    return this.prisma.notification.create({
      data: {
        businessId: payload.businessId,
        appointmentId: payload.appointmentId,
        recipient: payload.recipient,
        channel: NotificationChannel.EMAIL,
        type: payload.type,
        status,
        providerMessageId,
        sentAt: status === NotificationStatus.SENT ? new Date() : null,
      },
    });
  }

  async sendBookingConfirmation(appointmentId: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        customer: true,
        business: true,
        service: true,
        staff: true,
      },
    });

    if (!appointment || !appointment.customer.email) {
      return null;
    }

    const dateFormatted = new Date(appointment.startAt).toUTCString();

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #0f172a;">Appointment Confirmed!</h2>
        <p>Dear <strong>${appointment.customer.name}</strong>,</p>
        <p>Your appointment at <strong>${appointment.business.name}</strong> has been successfully booked.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p><strong>Service:</strong> ${appointment.service.name}</p>
        <p><strong>Staff:</strong> ${appointment.staff.name}</p>
        <p><strong>Date & Time:</strong> ${dateFormatted}</p>
        <p><strong>Total:</strong> ${appointment.currency} ${(Number(appointment.priceMinor) / 100).toFixed(2)}</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="color: #64748b; font-size: 14px;">If you need to reschedule or cancel, please contact ${appointment.business.name}.</p>
      </div>
    `;

    return this.sendEmail({
      businessId: appointment.businessId,
      appointmentId: appointment.id,
      recipient: appointment.customer.email,
      subject: `Booking Confirmed - ${appointment.business.name}`,
      html,
      type: NotificationType.BOOKING_CONFIRMATION,
    });
  }
}
