import { PaymentsService } from '../payments/payments.service';
import type { Request } from 'express';
export declare class WebhooksController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    handleRazorpayWebhook(signature: string, payload: any, req: Request): Promise<{
        status: string;
        received: boolean;
    }>;
}
