import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreatePaymentOrderDto, VerifyPaymentDto } from './dto/payment.dto';
import { Public } from '../../common/decorators/roles.decorator';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('create-order')
  @Public()
  @ApiOperation({ summary: 'Create server-side Razorpay payment order for an appointment' })
  @ApiResponse({ status: 201, description: 'Order created' })
  async createOrder(@Body() dto: CreatePaymentOrderDto) {
    return this.paymentsService.createOrder(dto);
  }

  @Post('verify')
  @Public()
  @ApiOperation({ summary: 'Verify Razorpay payment signature server-side and confirm appointment payment' })
  @ApiResponse({ status: 200, description: 'Payment verified and appointment updated' })
  async verifyPayment(@Body() dto: VerifyPaymentDto) {
    return this.paymentsService.verifyPayment(dto);
  }
}
