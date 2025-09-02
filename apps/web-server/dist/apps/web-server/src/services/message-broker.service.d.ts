import { OnModuleInit } from '@nestjs/common';
import { Event, RequestStatus } from '@shopflow/shared';
export declare class MessageBrokerService implements OnModuleInit {
    private readonly sqs;
    private readonly kafka;
    private readonly producer;
    private readonly dlqProducer;
    constructor();
    onModuleInit(): Promise<void>;
    publishEvent(event: Event): Promise<void>;
    publishInvoiceGenerated(requestId: string, invoiceId: number, pdfUrl: string, totalPrice: number): Promise<void>;
    publishPaymentProcessed(requestId: string, chargeId: string, amount: number, customerId: string): Promise<void>;
    publishShippingCreated(requestId: string, trackingId: string, address: string): Promise<void>;
    publishOrderCompleted(requestId: string, status: RequestStatus): Promise<void>;
}
