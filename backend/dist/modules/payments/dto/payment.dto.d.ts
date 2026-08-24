export declare class CreatePaymentOrderDto {
    appointmentId: string;
}
export declare class VerifyPaymentDto {
    appointmentId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
}
