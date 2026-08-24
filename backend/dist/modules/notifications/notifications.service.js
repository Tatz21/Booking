"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    configService;
    prisma;
    logger = new common_1.Logger(NotificationsService_1.name);
    resendClient = null;
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        const apiKey = this.configService.get('resend.apiKey');
        if (apiKey && !apiKey.includes('placeholder')) {
            try {
                const { Resend } = require('resend');
                this.resendClient = new Resend(apiKey);
            }
            catch (err) {
                this.logger.warn(`Resend SDK initialization deferred: ${err.message}`);
            }
        }
    }
    async sendEmail(payload) {
        let providerMessageId = null;
        let status = client_1.NotificationStatus.PENDING;
        const fromEmail = this.configService.get('resend.emailFrom') || 'no-reply@bookingplatform.com';
        if (this.resendClient) {
            try {
                const result = await this.resendClient.emails.send({
                    from: fromEmail,
                    to: payload.recipient,
                    subject: payload.subject,
                    html: payload.html,
                });
                if (result.error) {
                    status = client_1.NotificationStatus.FAILED;
                    this.logger.error(`Resend email delivery failed: ${JSON.stringify(result.error)}`);
                }
                else {
                    status = client_1.NotificationStatus.SENT;
                    providerMessageId = result.data?.id || null;
                }
            }
            catch (err) {
                status = client_1.NotificationStatus.FAILED;
                this.logger.error(`Email dispatch error: ${err.message}`);
            }
        }
        else {
            this.logger.log(`[Notification Email Simulation] To: ${payload.recipient} | Subject: ${payload.subject}`);
            status = client_1.NotificationStatus.SENT;
            providerMessageId = `mock_msg_${Date.now()}`;
        }
        return this.prisma.notification.create({
            data: {
                businessId: payload.businessId,
                appointmentId: payload.appointmentId,
                recipient: payload.recipient,
                channel: client_1.NotificationChannel.EMAIL,
                type: payload.type,
                status,
                providerMessageId,
                sentAt: status === client_1.NotificationStatus.SENT ? new Date() : null,
            },
        });
    }
    async sendBookingConfirmation(appointmentId) {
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
            type: client_1.NotificationType.BOOKING_CONFIRMATION,
        });
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map