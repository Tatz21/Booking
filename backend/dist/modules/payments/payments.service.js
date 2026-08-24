"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PaymentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const crypto = __importStar(require("crypto"));
const client_1 = require("@prisma/client");
let PaymentsService = PaymentsService_1 = class PaymentsService {
    configService;
    prisma;
    logger = new common_1.Logger(PaymentsService_1.name);
    razorpayClient = null;
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        const keyId = this.configService.get('razorpay.keyId');
        const keySecret = this.configService.get('razorpay.keySecret');
        if (keyId && keySecret && !keyId.includes('placeholder')) {
            try {
                const Razorpay = require('razorpay');
                this.razorpayClient = new Razorpay({
                    key_id: keyId,
                    key_secret: keySecret,
                });
            }
            catch (err) {
                this.logger.warn(`Razorpay SDK initialization deferred: ${err.message}`);
            }
        }
    }
    async createOrder(dto) {
        const appointment = await this.prisma.appointment.findUnique({
            where: { id: dto.appointmentId },
            include: { business: true },
        });
        if (!appointment) {
            throw new common_1.NotFoundException('Appointment not found');
        }
        if (appointment.paymentStatus === client_1.PaymentStatus.PAID) {
            throw new common_1.BadRequestException('Appointment is already paid');
        }
        const amountMinor = Number(appointment.priceMinor);
        const currency = appointment.currency || 'INR';
        let providerOrderId = `order_mock_${Date.now()}`;
        if (this.razorpayClient) {
            try {
                const order = await this.razorpayClient.orders.create({
                    amount: amountMinor,
                    currency,
                    receipt: `apt_${appointment.id.substring(0, 8)}`,
                    notes: {
                        appointmentId: appointment.id,
                        businessId: appointment.businessId,
                    },
                });
                providerOrderId = order.id;
            }
            catch (err) {
                this.logger.error(`Razorpay order creation failed: ${err.message}`);
                throw new common_1.BadRequestException(`Payment gateway error: ${err.message}`);
            }
        }
        const payment = await this.prisma.payment.create({
            data: {
                businessId: appointment.businessId,
                appointmentId: appointment.id,
                provider: client_1.PaymentProvider.RAZORPAY,
                providerOrderId,
                amountMinor: appointment.priceMinor,
                currency,
                status: client_1.PaymentRecordStatus.CREATED,
            },
        });
        return {
            paymentId: payment.id,
            orderId: providerOrderId,
            amount: amountMinor,
            currency,
            keyId: this.configService.get('razorpay.keyId') || 'rzp_test_placeholder',
            businessName: appointment.business.name,
        };
    }
    async verifyPayment(dto) {
        const appointment = await this.prisma.appointment.findUnique({
            where: { id: dto.appointmentId },
        });
        if (!appointment) {
            throw new common_1.NotFoundException('Appointment not found');
        }
        const keySecret = this.configService.get('razorpay.keySecret');
        if (keySecret && !keySecret.includes('placeholder')) {
            const generatedSignature = crypto
                .createHmac('sha256', keySecret)
                .update(`${dto.razorpayOrderId}|${dto.razorpayPaymentId}`)
                .digest('hex');
            if (generatedSignature !== dto.razorpaySignature) {
                throw new common_1.BadRequestException('Invalid payment signature verification failed');
            }
        }
        return this.prisma.$transaction(async (tx) => {
            await tx.payment.updateMany({
                where: {
                    appointmentId: appointment.id,
                    providerOrderId: dto.razorpayOrderId,
                },
                data: {
                    providerPaymentId: dto.razorpayPaymentId,
                    status: client_1.PaymentRecordStatus.CAPTURED,
                },
            });
            const updatedAppointment = await tx.appointment.update({
                where: { id: appointment.id },
                data: {
                    paymentStatus: client_1.PaymentStatus.PAID,
                },
                include: {
                    customer: true,
                    service: true,
                    staff: true,
                },
            });
            return {
                success: true,
                message: 'Payment verified and appointment confirmed',
                appointment: updatedAppointment,
            };
        });
    }
    async handleWebhook(rawBody, signature, payload) {
        const webhookSecret = this.configService.get('razorpay.webhookSecret');
        if (webhookSecret && !webhookSecret.includes('placeholder')) {
            const expectedSignature = crypto
                .createHmac('sha256', webhookSecret)
                .update(rawBody)
                .digest('hex');
            if (expectedSignature !== signature) {
                throw new common_1.BadRequestException('Invalid webhook signature');
            }
        }
        const event = payload?.event;
        this.logger.log(`Received Razorpay webhook event: ${event}`);
        if (event === 'payment.captured' || event === 'order.paid') {
            const paymentEntity = payload?.payload?.payment?.entity;
            const orderId = paymentEntity?.order_id;
            const paymentId = paymentEntity?.id;
            if (orderId) {
                const paymentRecord = await this.prisma.payment.findFirst({
                    where: { providerOrderId: orderId },
                });
                if (paymentRecord && paymentRecord.status !== client_1.PaymentRecordStatus.CAPTURED) {
                    await this.prisma.$transaction([
                        this.prisma.payment.update({
                            where: { id: paymentRecord.id },
                            data: {
                                providerPaymentId: paymentId,
                                status: client_1.PaymentRecordStatus.CAPTURED,
                            },
                        }),
                        this.prisma.appointment.update({
                            where: { id: paymentRecord.appointmentId },
                            data: {
                                paymentStatus: client_1.PaymentStatus.PAID,
                            },
                        }),
                    ]);
                }
            }
        }
        return { status: 'ok', received: true };
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = PaymentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map