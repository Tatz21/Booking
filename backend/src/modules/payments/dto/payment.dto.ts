import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreatePaymentOrderDto {
  @ApiProperty({ example: 'appointment-uuid' })
  @IsNotEmpty()
  @IsUUID('all')
  appointmentId: string;
}

export class VerifyPaymentDto {
  @ApiProperty({ example: 'appointment-uuid' })
  @IsNotEmpty()
  @IsUUID('all')
  appointmentId: string;

  @ApiProperty({ example: 'order_DBJOWzybf0sJbb' })
  @IsNotEmpty()
  @IsString()
  razorpayOrderId: string;

  @ApiProperty({ example: 'pay_DBJOPgYQqGhhLL' })
  @IsNotEmpty()
  @IsString()
  razorpayPaymentId: string;

  @ApiProperty({ example: '9ef4b6793a99e9f8a1e6ff897e08b983792e9b217b910b0376f0ff1471736143' })
  @IsNotEmpty()
  @IsString()
  razorpaySignature: string;
}
