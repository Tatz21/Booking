import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePaymentOrderDto, VerifyPaymentDto } from './dto/payment.dto';
import * as crypto from 'crypto';
import { PaymentProvider, PaymentRecordStatus, PaymentStatus } from '@prisma/client';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private razorpayClient: any = null;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const keyId = this.configService.get<string>('razorpay.keyId');
    const keySecret = this.configService.get<string>('razorpay.keySecret');

    if (keyId && keySecret && !keyId.includes('placeholder')) {
      try {
        const Razorpay = require('razorpay');
        this.razorpayClient = new Razorpay({
          key_id: keyId,
          key_secret: keySecret,
        });
      } catch (err) {
        this.logger.warn(`Razorpay SDK initialization deferred: ${err.message}`);
      }
    }
  }

  async createOrder(dto: CreatePaymentOrderDto) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: dto.appointmentId },
      include: { business: true },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    if (appointment.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Appointment is already paid');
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
      } catch (err) {
        this.logger.error(`Razorpay order creation failed: ${err.message}`);
        throw new BadRequestException(`Payment gateway error: ${err.message}`);
      }
    }

    // Save payment record
    const payment = await this.prisma.payment.create({
      data: {
        businessId: appointment.businessId,
        appointmentId: appointment.id,
        provider: PaymentProvider.RAZORPAY,
        providerOrderId,
        amountMinor: appointment.priceMinor,
        currency,
        status: PaymentRecordStatus.CREATED,
      },
    });

    return {
      paymentId: payment.id,
      orderId: providerOrderId,
      amount: amountMinor,
      currency,
      keyId: this.configService.get<string>('razorpay.keyId') || 'rzp_test_placeholder',
      businessName: appointment.business.name,
    };
  }

  async verifyPayment(dto: VerifyPaymentDto) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: dto.appointmentId },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    const keySecret = this.configService.get<string>('razorpay.keySecret');

    // Server-side HMAC SHA256 Signature verification
    if (keySecret && !keySecret.includes('placeholder')) {
      const generatedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${dto.razorpayOrderId}|${dto.razorpayPaymentId}`)
        .digest('hex');

      if (generatedSignature !== dto.razorpaySignature) {
        throw new BadRequestException('Invalid payment signature verification failed');
      }
    }

    return this.prisma.$transaction(async (tx: any) => {
      // 1. Update or create payment record
      await tx.payment.updateMany({
        where: {
          appointmentId: appointment.id,
          providerOrderId: dto.razorpayOrderId,
        },
        data: {
          providerPaymentId: dto.razorpayPaymentId,
          status: PaymentRecordStatus.CAPTURED,
        },
      });

      // 2. Authoritatively update appointment payment status
      const updatedAppointment = await tx.appointment.update({
        where: { id: appointment.id },
        data: {
          paymentStatus: PaymentStatus.PAID,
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

  async handleWebhook(rawBody: string, signature: string, payload: any) {
    const webhookSecret = this.configService.get<string>('razorpay.webhookSecret');

    if (webhookSecret && !webhookSecret.includes('placeholder')) {
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBody)
        .digest('hex');

      if (expectedSignature !== signature) {
        throw new BadRequestException('Invalid webhook signature');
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

        if (paymentRecord && paymentRecord.status !== PaymentRecordStatus.CAPTURED) {
          await this.prisma.$transaction([
            this.prisma.payment.update({
              where: { id: paymentRecord.id },
              data: {
                providerPaymentId: paymentId,
                status: PaymentRecordStatus.CAPTURED,
              },
            }),
            this.prisma.appointment.update({
              where: { id: paymentRecord.appointmentId },
              data: {
                paymentStatus: PaymentStatus.PAID,
              },
            }),
          ]);
        }
      }
    }

    return { status: 'ok', received: true };
  }
}
