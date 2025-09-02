import { Schema } from 'ottoman';
import { BaseModel, BaseDocument } from './base.model';
import { RequestStatus } from '../types/request';



export interface RequestDocument extends BaseDocument {
  userId: string;
  status: RequestStatus;
  totalPrice: number;
  shippingAddress?: string;
  items?: string[]; // Array of RequestItem IDs
  paymentIntentId?: string;
  invoiceId?: string;
  trackingId?: string;
}

export class RequestModel extends BaseModel<RequestDocument> {
  constructor() {
    const requestSchema = new Schema({
      id: { type: String, required: true },
      userId: { type: String, required: true },
      status: { 
        type: String, 
        required: true, 
        enum: Object.values(RequestStatus),
        default: RequestStatus.PENDING 
      },
      totalPrice: { type: Number, required: true },
      shippingAddress: { type: String, required: true },
      items: { type: [String], required: false, default: [] },
      paymentIntentId: { type: String, required: false },
      invoiceId: { type: String, required: false },
      trackingId: { type: String, required: false },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
    });

    super(requestSchema, 'Request');
  }

  async findByUserId(userId: string): Promise<RequestDocument[]> {
    return await this.find({ userId });
  }

  async findByStatus(status: RequestStatus): Promise<RequestDocument[]> {
    return await this.find({ status });
  }

  async findByPaymentIntentId(paymentIntentId: string): Promise<RequestDocument | null> {
    return await this.findOne({ paymentIntentId });
  }

  async createRequest(data: Omit<RequestDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<RequestDocument> {
    const id = `request_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return await this.create({
      ...data,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async updateStatus(id: string, status: RequestStatus): Promise<RequestDocument | null> {
    return await this.updateById(id, { status, updatedAt: new Date() });
  }

  async addItem(id: string, itemId: string): Promise<RequestDocument | null> {
    const request = await this.findById(id);
    if (!request) return null;
    
    const items = request.items || [];
    items.push(itemId);
    return await this.updateById(id, { items, updatedAt: new Date() });
  }
}
