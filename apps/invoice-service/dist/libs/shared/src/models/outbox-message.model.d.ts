import { BaseModel, BaseDocument } from './base.model';
export interface OutboxMessageDocument extends BaseDocument {
    eventType: string;
    eventData: any;
    status: 'pending' | 'sent' | 'failed';
    retryCount: number;
    maxRetries: number;
    nextRetryAt?: Date;
    sentAt?: Date;
    errorMessage?: string;
}
export declare class OutboxMessageModel extends BaseModel<OutboxMessageDocument> {
    constructor();
    findPending(): Promise<OutboxMessageDocument[]>;
    findFailed(): Promise<OutboxMessageDocument[]>;
    findByEventType(eventType: string): Promise<OutboxMessageDocument[]>;
    createOutboxMessage(data: Omit<OutboxMessageDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<OutboxMessageDocument>;
    markAsSent(id: string): Promise<OutboxMessageDocument | null>;
    markAsFailed(id: string, errorMessage: string): Promise<OutboxMessageDocument | null>;
}
