import { Schema } from 'ottoman';
import { BaseModel, BaseDocument } from './base.model';

export interface RequestItemDocument extends BaseDocument {
  requestId: string;
  productId: string;
  quantity: number;
  price: number;
  totalPrice: number;
}

export class RequestItemModel extends BaseModel<RequestItemDocument> {
  constructor() {
    const requestItemSchema = new Schema({
      id: { type: String, required: true },
      requestId: { type: String, required: true },
      productId: { type: String, required: true },
      quantity: { type: Number, required: true, min: 1 },
      price: { type: Number, required: true, min: 0 },
      totalPrice: { type: Number, required: true, min: 0 },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
    });

    super(requestItemSchema, 'RequestItem');
  }

  async findByRequestId(requestId: string): Promise<RequestItemDocument[]> {
    return await this.find({ requestId });
  }

  async findByProductId(productId: string): Promise<RequestItemDocument[]> {
    return await this.find({ productId });
  }

  async createRequestItem(data: Omit<RequestItemDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<RequestItemDocument> {
    const id = `request_item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return await this.create({
      ...data,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async updateQuantity(id: string, quantity: number): Promise<RequestItemDocument | null> {
    const totalPrice = quantity * (await this.findById(id))?.price || 0;
    return await this.updateById(id, { 
      quantity, 
      totalPrice, 
      updatedAt: new Date() 
    });
  }
}
