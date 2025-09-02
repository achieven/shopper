import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { 
  UserModel, 
  RequestModel, 
  RequestItemModel, 
  ProductModel, 
  InvoiceModel,
  EMAIL_CONFIG 
} from '@shopflow/shared';
import { EmailTemplateService, EmailData } from './email-template.service';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private userModel: UserModel;
  private requestModel: RequestModel;
  private requestItemModel: RequestItemModel;
  private productModel: ProductModel;
  private invoiceModel: InvoiceModel;

  constructor(
    private readonly emailTemplateService: EmailTemplateService,
  ) {
    this.setupTransporter();
    this.initializeModels();
  }

  private initializeModels() {
    this.userModel = new UserModel();
    this.requestModel = new RequestModel();
    this.requestItemModel = new RequestItemModel();
    this.productModel = new ProductModel();
    this.invoiceModel = new InvoiceModel();
  }

  private setupTransporter() {
    this.transporter = nodemailer.createTransport({
      host: EMAIL_CONFIG.smtp.host,
      port: EMAIL_CONFIG.smtp.port,
      secure: EMAIL_CONFIG.smtp.secure,
      auth: EMAIL_CONFIG.smtp.auth,
    });
  }

  async sendOrderConfirmationEmail(requestId: string): Promise<void> {
    const emailData = await this.getEmailData(requestId);
    const content = this.emailTemplateService.generateEmailContent('orderConfirmation', emailData);
    const subject = this.emailTemplateService.getEmailSubject('orderConfirmation', requestId);

    await this.sendEmail(emailData.customerName, content, subject);
  }

  async sendInvoiceGeneratedEmail(requestId: string): Promise<void> {
    const emailData = await this.getEmailData(requestId);
    
    // Get invoice URL
    const invoice = await this.invoiceModel.findByRequestId(requestId);
    if (invoice) {
      emailData.invoiceUrl = invoice.pdfUrl;
    }

    const content = this.emailTemplateService.generateEmailContent('invoiceGenerated', emailData);
    const subject = this.emailTemplateService.getEmailSubject('invoiceGenerated', requestId);

    await this.sendEmail(emailData.customerName, content, subject);
  }

  async sendPaymentProcessedEmail(requestId: string, chargeId: string): Promise<void> {
    const emailData = await this.getEmailData(requestId);
    emailData.chargeId = chargeId;

    const content = this.emailTemplateService.generateEmailContent('paymentProcessed', emailData);
    const subject = this.emailTemplateService.getEmailSubject('paymentProcessed', requestId);

    await this.sendEmail(emailData.customerName, content, subject);
  }

  async sendShippingCreatedEmail(requestId: string, trackingId: string): Promise<void> {
    const emailData = await this.getEmailData(requestId);
    emailData.trackingId = trackingId;

    const content = this.emailTemplateService.generateEmailContent('shippingCreated', emailData);
    const subject = this.emailTemplateService.getEmailSubject('shippingCreated', requestId);

    await this.sendEmail(emailData.customerName, content, subject);
  }

  async sendOrderCompletedEmail(requestId: string): Promise<void> {
    const emailData = await this.getEmailData(requestId);

    const content = this.emailTemplateService.generateEmailContent('orderCompleted', emailData);
    const subject = this.emailTemplateService.getEmailSubject('orderCompleted', requestId);

    await this.sendEmail(emailData.customerName, content, subject);
  }

  private async getEmailData(requestId: string): Promise<EmailData> {
    const request = await this.requestModel.findById(requestId);

    if (!request) {
      throw new Error(`Request ${requestId} not found`);
    }

    const user = await this.userModel.findById(request.userId);

    if (!user) {
      throw new Error(`User ${request.userId} not found`);
    }

    const requestItems = await this.requestItemModel.findByRequestId(requestId);
    const productIds = requestItems.map(item => item.productId);
    const products = await Promise.all(
      productIds.map(id => this.productModel.findById(id))
    );

    return {
      requestId: request.id,
      totalPrice: Number(request.totalPrice),
      products: requestItems.map(item => {
        const product = products.find(p => p?.id === item.productId);
        return {
          name: product?.name || 'Unknown Product',
          quantity: item.quantity,
          price: Number(item.price),
        };
      }),
      customerName: user.email.split('@')[0], // Use email prefix as name
      address: user.address,
    };
  }

  private async sendEmail(to: string, html: string, subject: string): Promise<void> {
    const mailOptions = {
      from: EMAIL_CONFIG.from,
      to,
      subject,
      html,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Email sent successfully to ${to} with subject: ${subject}`);
    } catch (error) {
      console.error('Failed to send email:', error);
      throw error;
    }
  }
}
