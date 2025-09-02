export declare class InvoiceService {
    private readonly sqs;
    private requestModel;
    private requestItemModel;
    private productModel;
    private invoiceModel;
    private outboxModel;
    constructor();
    private initializeModels;
    processInvoiceGeneration(requestId: string): Promise<void>;
    private generateInvoicePDF;
    private publishInvoiceGenerated;
}
