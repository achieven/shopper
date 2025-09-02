import { BaseModel, BaseDocument } from './base.model';
export interface RequestItemDocument extends BaseDocument {
    requestId: string;
    productId: string;
    quantity: number;
    price: number;
    totalPrice: number;
}
export declare class RequestItemModel extends BaseModel<RequestItemDocument> {
    constructor();
    findByRequestId(requestId: string): Promise<RequestItemDocument[]>;
    findByProductId(productId: string): Promise<RequestItemDocument[]>;
    createRequestItem(data: Omit<RequestItemDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<RequestItemDocument>;
    updateQuantity(id: string, quantity: number): Promise<RequestItemDocument | null>;
}
