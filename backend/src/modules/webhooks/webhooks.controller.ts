import { Controller, Post, Headers, Body, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PaymentsService } from '../payments/payments.service';
import { Public } from '../../common/decorators/roles.decorator';
import type { Request } from 'express';

@ApiTags('Webhooks')
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('razorpay')
  @Public()
  @ApiOperation({ summary: 'Razorpay webhook receiver with idempotent signature verification' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  async handleRazorpayWebhook(
    @Headers('x-razorpay-signature') signature: string,
    @Body() payload: any,
    @Req() req: Request,
  ) {
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    return this.paymentsService.handleWebhook(rawBody, signature, payload);
  }
}
