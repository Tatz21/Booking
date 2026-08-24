import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePaymentOrderDto, VerifyPaymentDto } from './dto/payment.dto';
export declare class PaymentsService {
    private readonly configService;
    private readonly prisma;
    private readonly logger;
    private razorpayClient;
    constructor(configService: ConfigService, prisma: PrismaService);
    createOrder(dto: CreatePaymentOrderDto): Promise<{
        paymentId: string;
        orderId: string;
        amount: number;
        currency: string;
        keyId: string;
        businessName: string;
    }>;
    verifyPayment(dto: VerifyPaymentDto): Promise<any>;
    handleWebhook(rawBody: string, signature: string, payload: any): Promise<{
        status: string;
        received: boolean;
    }>;
}
