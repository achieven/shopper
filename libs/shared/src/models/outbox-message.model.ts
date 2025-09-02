import { Schema } from 'ottoman';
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

export class OutboxMessageModel extends BaseModel<OutboxMessageDocument> {
  constructor() {
    const outboxMessageSchema = new Schema({
      id: { type: String, required: true },
      eventType: { type: String, required: true },
      eventData: { type: Object, required: true },
      status: { 
        type: String, 
        required: true, 
        enum: ['pending', 'sent', 'failed'],
        default: 'pending'
      },
      retryCount: { type: Number, required: true, default: 0 },
      maxRetries: { type: Number, required: true, default: 3 },
      nextRetryAt: { type: Date, required: false },
      sentAt: { type: Date, required: false },
      errorMessage: { type: String, required: false },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
    });

    super(outboxMessageSchema, 'OutboxMessage');
  }

  async findPending(): Promise<OutboxMessageDocument[]> {
    return await this.find({ status: 'pending' });
  }

  async findFailed(): Promise<OutboxMessageDocument[]> {
    return await this.find({ status: 'failed' });
  }

  async findByEventType(eventType: string): Promise<OutboxMessageDocument[]> {
    return await this.find({ eventType });
  }

  async createOutboxMessage(data: Omit<OutboxMessageDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<OutboxMessageDocument> {
    const id = `outbox_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return await this.create({
      ...data,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async markAsSent(id: string): Promise<OutboxMessageDocument | null> {
    return await this.updateById(id, { 
      status: 'sent', 
      sentAt: new Date(), 
      updatedAt: new Date() 
    });
  }

  async markAsFailed(id: string, errorMessage: string): Promise<OutboxMessageDocument | null> {
    const message = await this.findById(id);
    if (!message) return null;

    const retryCount = message.retryCount + 1;
    const status = retryCount >= message.maxRetries ? 'failed' : 'pending';
    const nextRetryAt = status === 'pending' ? new Date(Date.now() + 5 * 60 * 1000) : undefined; // 5 minutes

    return await this.updateById(id, { 
      status, 
      retryCount, 
      nextRetryAt, 
      errorMessage, 
      updatedAt: new Date() 
    });
  }
}
