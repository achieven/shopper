import { Injectable } from '@nestjs/common';
import { SQS } from 'aws-sdk';
import { 
  RequestModel, 
  RequestItemModel, 
  UserModel, 
  OutboxMessageModel,
  EventType, 
  RequestStatus, 
  SQS_CONFIG, 
  AWS_CONFIG 
} from '@shopflow/shared';
import { StripeService } from './stripe.service';

@Injectable()
export class BillingService {
  private readonly sqs: SQS;
  private requestModel: RequestModel;
  private requestItemModel: RequestItemModel;
  private userModel: UserModel;
  private outboxModel: OutboxMessageModel;

  constructor(
    private readonly stripeService: StripeService,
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
    this.outboxModel = new OutboxMessageModel();
  }

  async processPayment(requestId: string): Promise<void> {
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

      // Verify price matches sum of products
      const items = await this.requestItemModel.findByRequestId(requestId);

      const calculatedTotal = items.reduce((sum, item) => sum + Number(item.price), 0);
      
      if (Math.abs(calculatedTotal - Number(request.totalPrice)) > 0.01) {
        throw new Error('Price mismatch detected');
      }

      // Process payment with Stripe
      const charge = await this.stripeService.createCharge(
        Number(request.totalPrice),
        user.customerId,
        {
          requestId: request.id,
          userId: request.userId,
        }
      );

      // Update request with charge ID
      await this.requestModel.updateById(requestId, {
        chargeId: charge.id,
        status: RequestStatus.BILLED,
      });

      // Create outbox message
      const outboxMessage = await this.outboxModel.createOutboxMessage({
        eventType: EventType.PAYMENT_PROCESSED,
        eventData: {
          chargeId: charge.id,
          amount: request.totalPrice,
          customerId: user.customerId,
        },
        status: 'pending',
        retryCount: 0,
        maxRetries: 3,
      });

      // Publish to message broker
      try {
        await this.publishPaymentProcessed(requestId, charge.id, request.totalPrice, user.customerId);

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

  private async publishPaymentProcessed(
    requestId: string,
    chargeId: string,
    amount: number,
    customerId: string,
  ): Promise<void> {
    const params: SQS.SendMessageRequest = {
      QueueUrl: SQS_CONFIG.queueUrl,
      MessageBody: JSON.stringify({
        eventType: EventType.PAYMENT_PROCESSED,
        requestId,
        timestamp: new Date().toISOString(),
        data: {
          chargeId,
          amount,
          customerId,
        },
      }),
      MessageAttributes: {
        EventType: {
          DataType: 'String',
          StringValue: EventType.PAYMENT_PROCESSED,
        },
        RequestId: {
          DataType: 'String',
          StringValue: requestId,
        },
      },
    };

    await this.sqs.sendMessage(params).promise();
    console.log(`Payment processed event published for request ${requestId}`);
  }
}
