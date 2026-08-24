import { PaymentsService } from './payments.service';
import { CreatePaymentOrderDto, VerifyPaymentDto } from './dto/payment.dto';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    createOrder(dto: CreatePaymentOrderDto): Promise<{
        paymentId: string;
        orderId: string;
        amount: number;
        currency: string;
        keyId: string;
        businessName: string;
    }>;
    verifyPayment(dto: VerifyPaymentDto): Promise<any>;
}
