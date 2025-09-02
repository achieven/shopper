import { Schema } from 'ottoman';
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

export class InvoiceModel extends BaseModel<InvoiceDocument> {
  constructor() {
    const invoiceSchema = new Schema({
      id: { type: String, required: true },
      requestId: { type: String, required: true },
      invoiceNumber: { type: String, required: true, unique: true },
      amount: { type: Number, required: true, min: 0 },
      status: { 
        type: String, 
        required: true, 
        enum: ['pending', 'paid', 'cancelled'],
        default: 'pending'
      },
      pdfUrl: { type: String, required: false },
      dueDate: { type: Date, required: true },
      paidAt: { type: Date, required: false },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
    });

    super(invoiceSchema, 'Invoice');
  }

  async findByRequestId(requestId: string): Promise<InvoiceDocument | null> {
    return await this.findOne({ requestId });
  }

  async findByInvoiceNumber(invoiceNumber: string): Promise<InvoiceDocument | null> {
    return await this.findOne({ invoiceNumber });
  }

  async findByStatus(status: string): Promise<InvoiceDocument[]> {
    return await this.find({ status });
  }

  async createInvoice(data: Omit<InvoiceDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<InvoiceDocument> {
    const id = `invoice_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return await this.create({
      ...data,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async markAsPaid(id: string): Promise<InvoiceDocument | null> {
    return await this.updateById(id, { 
      status: 'paid', 
      paidAt: new Date(), 
      updatedAt: new Date() 
    });
  }

  async updatePdfUrl(id: string, pdfUrl: string): Promise<InvoiceDocument | null> {
    return await this.updateById(id, { 
      pdfUrl, 
      updatedAt: new Date() 
    });
  }
}
