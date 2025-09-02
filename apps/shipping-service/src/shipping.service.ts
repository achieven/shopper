import { Injectable } from '@nestjs/common';
import { SQS } from 'aws-sdk';
import { 
  RequestModel, 
  RequestItemModel, 
  UserModel, 
  ProductModel, 
  OutboxMessageModel,
  EventType, 
  RequestStatus, 
  SQS_CONFIG, 
  AWS_CONFIG 
} from '@shopflow/shared';
import { ShippingPartnerService } from './shipping-partner.service';

@Injectable()
export class ShippingService {
  private readonly sqs: SQS;
  private requestModel: RequestModel;
  private requestItemModel: RequestItemModel;
  private userModel: UserModel;
  private productModel: ProductModel;
  private outboxModel: OutboxMessageModel;

  constructor(
    private readonly shippingPartnerService: ShippingPartnerService,
  ) {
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
    this.userModel = new UserModel();
    this.productModel = new ProductModel();
    this.outboxModel = new OutboxMessageModel();
  }

  async processShipping(requestId: string): Promise<void> {
    try {
      // Get request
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

      // Create shipping order with partner
      const shippingOrder = await this.shippingPartnerService.createShippingOrder({
        customerName: user.name || user.email.split('@')[0],
        address: user.address,
        items: requestItems.map(item => {
          const product = products.find(p => p?.id === item.productId);
          return {
            name: product?.name || 'Unknown Product',
            quantity: item.quantity,
            weight: product?.weight || 1, // Default weight
          };
        }),
      });

      // Update request with tracking ID
      await this.requestModel.updateById(requestId, {
        trackingId: shippingOrder.trackingId,
        status: RequestStatus.SHIPPED,
      });

      // Create outbox message
      const outboxMessage = await this.outboxModel.createOutboxMessage({
        eventType: EventType.SHIPPING_CREATED,
        eventData: {
          trackingId: shippingOrder.trackingId,
          shippingPartner: shippingOrder.partner,
          estimatedDelivery: shippingOrder.estimatedDelivery,
        },
        status: 'pending',
        retryCount: 0,
        maxRetries: 3,
      });

      // Publish to message broker
      try {
        await this.publishShippingCreated(requestId, shippingOrder.trackingId, shippingOrder.partner);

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

  private async publishShippingCreated(
    requestId: string,
    trackingId: string,
    shippingPartner: string,
  ): Promise<void> {
    const params: SQS.SendMessageRequest = {
      QueueUrl: SQS_CONFIG.queueUrl,
      MessageBody: JSON.stringify({
        eventType: EventType.SHIPPING_CREATED,
        requestId,
        timestamp: new Date().toISOString(),
        data: {
          trackingId,
          shippingPartner,
        },
      }),
      MessageAttributes: {
        EventType: {
          DataType: 'String',
          StringValue: EventType.SHIPPING_CREATED,
        },
        RequestId: {
          DataType: 'String',
          StringValue: requestId,
        },
      },
    };

    await this.sqs.sendMessage(params).promise();
    console.log(`Shipping created event published for request ${requestId}`);
  }
}
