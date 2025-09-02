import { BaseModel, BaseDocument } from './base.model';
import { RequestStatus } from '../types/request';
export interface RequestDocument extends BaseDocument {
    userId: string;
    status: RequestStatus;
    totalPrice: number;
    shippingAddress?: string;
    items?: string[];
    paymentIntentId?: string;
    invoiceId?: string;
    trackingId?: string;
}
export declare class RequestModel extends BaseModel<RequestDocument> {
    constructor();
    findByUserId(userId: string): Promise<RequestDocument[]>;
    findByStatus(status: RequestStatus): Promise<RequestDocument[]>;
    findByPaymentIntentId(paymentIntentId: string): Promise<RequestDocument | null>;
    createRequest(data: Omit<RequestDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<RequestDocument>;
    updateStatus(id: string, status: RequestStatus): Promise<RequestDocument | null>;
    addItem(id: string, itemId: string): Promise<RequestDocument | null>;
}
