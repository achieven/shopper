import { Injectable, OnModuleInit } from '@nestjs/common';
import { SQS } from 'aws-sdk';
import { EventType, SQS_CONFIG, AWS_CONFIG, KAFKA_CONFIG } from '@shopflow/shared';
import { EmailService } from './email.service';
import { Kafka, Consumer, Producer, ConsumerConfig } from 'kafkajs';

@Injectable()
export class SqsConsumerService implements OnModuleInit {
  private readonly sqs: SQS;
  private readonly kafka: Kafka;
  private readonly consumer: Consumer;
  private readonly producer: Producer;
  private readonly consumerConfig: ConsumerConfig;

  constructor(
    private readonly emailService: EmailService,
  ) {
    this.sqs = new SQS({
      region: AWS_CONFIG.region,
      endpoint: AWS_CONFIG.endpoint,
      credentials: {
        accessKeyId: AWS_CONFIG.accessKeyId || 'test',
        secretAccessKey: AWS_CONFIG.secretAccessKey || 'test',
      },
    });

    this.kafka = new Kafka({
      brokers: [`${process.env.KAFKA_HOST || 'localhost'}:9092`]
    })

    this.consumerConfig = {
      groupId: 'email-group',
      retry: {
        retries: 3,
        restartOnFailure: async(err) => {
          return Promise.resolve(false)
        }
      }
    }
    this.consumer = this.kafka.consumer(this.consumerConfig)
    this.producer = this.kafka.producer({
      idempotent: true,
    })
  }

  async onModuleInit() {
    await this.consumer.connect()
    await this.producer.connect()
    await this.consumer.subscribe({ topic: KAFKA_CONFIG.topics.requestReceived, fromBeginning: true })

    let counter = 0
    await this.consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        console.log('email service')
        if (counter === this.consumerConfig.retry.retries) {
          await this.producer.send({
            topic: KAFKA_CONFIG.topics.deadLetter,
            messages: [
              { value: message.value, key: JSON.parse(message.value.toString()).requestId },
            ],
          })
        }
      }
    })
  }

  private async startPolling() {
    console.log('Starting SQS polling for Email Service...');
    
    setInterval(async () => {
      try {
        await this.pollMessages();
      } catch (error) {
        console.error('Error polling SQS messages:', error);
      }
    }, 5000); // Poll every 5 seconds
  }

  private async pollMessages() {
    const params: SQS.ReceiveMessageRequest = {
      QueueUrl: SQS_CONFIG.queueUrl,
      MaxNumberOfMessages: 10,
      WaitTimeSeconds: 20,
      MessageAttributeNames: ['All'],
    };

    try {
      const result = await this.sqs.receiveMessage(params).promise();
      
      if (result.Messages) {
        for (const message of result.Messages) {
          await this.processMessage(message);
        }
      }
    } catch (error) {
      console.error('Error receiving messages from SQS:', error);
    }
  }

  private async processMessage(message: SQS.Message) {
    try {
      const body = JSON.parse(message.Body || '{}');
      const eventType = body.eventType;
      const requestId = body.requestId;
      const data = body.data;

      console.log(`Processing email for event: ${eventType} for request ${requestId}`);

      switch (eventType) {
        case EventType.REQUEST_CREATED:
          await this.emailService.sendOrderConfirmationEmail(requestId);
          break;
        
        case EventType.INVOICE_GENERATED:
          await this.emailService.sendInvoiceGeneratedEmail(requestId);
          break;
        
        case EventType.PAYMENT_PROCESSED:
          await this.emailService.sendPaymentProcessedEmail(requestId, data.chargeId);
          break;
        
        case EventType.SHIPPING_CREATED:
          await this.emailService.sendShippingCreatedEmail(requestId, data.trackingId);
          break;
        
        case EventType.ORDER_COMPLETED:
          await this.emailService.sendOrderCompletedEmail(requestId);
          break;
        
        default:
          console.log(`Unknown event type: ${eventType}`);
      }

      // Delete the message after successful processing
      await this.deleteMessage(message.ReceiptHandle);
    } catch (error) {
      console.error('Error processing email message:', error);
      // In a real application, you might want to move the message to a DLQ
    }
  }

  private async deleteMessage(receiptHandle: string) {
    const params: SQS.DeleteMessageRequest = {
      QueueUrl: SQS_CONFIG.queueUrl,
      ReceiptHandle: receiptHandle,
    };

    try {
      await this.sqs.deleteMessage(params).promise();
      console.log('Email message deleted successfully');
    } catch (error) {
      console.error('Error deleting email message:', error);
    }
  }
}
