import { Injectable } from '@nestjs/common';
import { SQS } from 'aws-sdk';
import * as PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';
import { 
  RequestModel, 
  RequestItemModel, 
  ProductModel, 
  InvoiceModel, 
  OutboxMessageModel,
  EventType, 
  RequestStatus, 
  SQS_CONFIG, 
  AWS_CONFIG 
} from '@shopflow/shared';

@Injectable()
export class InvoiceService {
  private readonly sqs: SQS;
  private requestModel: RequestModel;
  private requestItemModel: RequestItemModel;
  private productModel: ProductModel;
  private invoiceModel: InvoiceModel;
  private outboxModel: OutboxMessageModel;

  constructor() {
    this.initializeModels();
    this.sqs = new SQS({
      region: AWS_CONFIG.region,
      endpoint: AWS_CONFIG.endpoint,
      credentials: {
        accessKeyId: AWS_CONFIG.accessKeyId || 'test',
        secretAccessKey: AWS_CONFIG.secretAccessKey || 'test',
      },
    });
  }

  private initializeModels() {
    this.requestModel = new RequestModel();
    this.requestItemModel = new RequestItemModel();
    this.productModel = new ProductModel();
    this.invoiceModel = new InvoiceModel();
    this.outboxModel = new OutboxMessageModel();
  }

  async processInvoiceGeneration(requestId: string): Promise<void> {
    try {
      // Get request
      const request = await this.requestModel.findById(requestId);

      if (!request) {
        throw new Error(`Request ${requestId} not found`);
      }

      const requestItems = await this.requestItemModel.findByRequestId(requestId);
      const productIds = requestItems.map(item => item.productId);
      const products = await Promise.all(
        productIds.map(id => this.productModel.findById(id))
      );

      // Generate PDF invoice
      const pdfUrl = await this.generateInvoicePDF(request, requestItems, products);

      // Create invoice record
      const invoice = await this.invoiceModel.createInvoice({
        requestId: request.id,
        invoiceNumber: `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        amount: request.totalPrice,
        status: 'pending',
        pdfUrl,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      });

      // Update request status
      await this.requestModel.updateStatus(requestId, RequestStatus.INVOICED);

      // Create outbox message
      const outboxMessage = await this.outboxModel.createOutboxMessage({
        eventType: EventType.INVOICE_GENERATED,
        eventData: {
          invoiceId: invoice.id,
          pdfUrl: invoice.pdfUrl,
          totalPrice: request.totalPrice,
        },
        status: 'pending',
        retryCount: 0,
        maxRetries: 3,
      });

      // Publish to message broker
      try {
        await this.publishInvoiceGenerated(requestId, invoice.id, pdfUrl, request.totalPrice);

        // Mark as published
        await this.outboxModel.markAsSent(outboxMessage.id);
      } catch (error) {
        console.error('Failed to publish to message broker:', error);
        // Message will be retried by outbox processor
      }
    } catch (error) {
      throw error;
    }
  }

  private async generateInvoicePDF(request: any, items: any[], products: any[]): Promise<string> {
    const doc = new PDFDocument();
    const filename = `invoice-${request.id}-${Date.now()}.pdf`;
    const filepath = path.join(process.cwd(), 'invoices', filename);

    // Ensure invoices directory exists
    if (!fs.existsSync(path.join(process.cwd(), 'invoices'))) {
      fs.mkdirSync(path.join(process.cwd(), 'invoices'), { recursive: true });
    }

    const stream = fs.createWriteStream(filepath);
    doc.pipe(stream);

    // Generate PDF content
    doc.fontSize(20).text('INVOICE', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Invoice #: ${request.id}`);
    doc.text(`Date: ${new Date().toLocaleDateString()}`);
    doc.text(`Customer ID: ${request.userId}`);
    doc.moveDown();

    // Items table
    doc.fontSize(14).text('Items:', { underline: true });
    doc.moveDown();

    let total = 0;
    items.forEach(item => {
      const product = products.find(p => p?.id === item.productId);
      const itemTotal = item.quantity * item.price;
      total += itemTotal;

      doc.text(`${product?.name || 'Unknown Product'}`);
      doc.text(`  Quantity: ${item.quantity} x $${item.price} = $${itemTotal.toFixed(2)}`);
    });

    doc.moveDown();
    doc.fontSize(16).text(`Total: $${total.toFixed(2)}`, { align: 'right' });

    doc.end();

    return new Promise((resolve, reject) => {
      stream.on('finish', () => {
        resolve(`/invoices/${filename}`);
      });
      stream.on('error', reject);
    });
  }

  private async publishInvoiceGenerated(
    requestId: string,
    invoiceId: string,
    pdfUrl: string,
    amount: number,
  ): Promise<void> {
    const params: SQS.SendMessageRequest = {
      QueueUrl: SQS_CONFIG.queueUrl,
      MessageBody: JSON.stringify({
        eventType: EventType.INVOICE_GENERATED,
        requestId,
        timestamp: new Date().toISOString(),
        data: {
          invoiceId,
          pdfUrl,
          amount,
        },
      }),
      MessageAttributes: {
        EventType: {
          DataType: 'String',
          StringValue: EventType.INVOICE_GENERATED,
        },
        RequestId: {
          DataType: 'String',
          StringValue: requestId,
        },
      },
    };

    await this.sqs.sendMessage(params).promise();
    console.log(`Invoice generated event published for request ${requestId}`);
  }
}
