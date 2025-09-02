import { OnModuleInit } from '@nestjs/common';
import { InvoiceService } from './invoice/invoice.service';
export declare class SqsConsumerService implements OnModuleInit {
    private readonly invoiceService;
    private readonly sqs;
    private readonly kafka;
    private readonly consumer;
    private readonly producer;
    private readonly consumerConfig;
    constructor(invoiceService: InvoiceService);
    onModuleInit(): Promise<void>;
    private startPolling;
    private pollMessages;
    private processMessage;
    private deleteMessage;
}
