import { BaseModel, BaseDocument } from './base.model';
export interface InvoiceDocument extends BaseDocument {
    requestId: string;
    invoiceNumber: string;
    amount: number;
    status: 'pending' | 'paid' | 'cancelled';
    pdfUrl?: string;
    dueDate: Date;
    paidAt?: Date;
}
export declare class InvoiceModel extends BaseModel<InvoiceDocument> {
    constructor();
    findByRequestId(requestId: string): Promise<InvoiceDocument | null>;
    findByInvoiceNumber(invoiceNumber: string): Promise<InvoiceDocument | null>;
    findByStatus(status: string): Promise<InvoiceDocument[]>;
    createInvoice(data: Omit<InvoiceDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<InvoiceDocument>;
    markAsPaid(id: string): Promise<InvoiceDocument | null>;
    updatePdfUrl(id: string, pdfUrl: string): Promise<InvoiceDocument | null>;
}
