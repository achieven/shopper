import { Injectable, OnModuleInit } from '@nestjs/common';
import { SQS } from 'aws-sdk';
import { Event, EventType, SQS_CONFIG, AWS_CONFIG, RequestStatus, KAFKA_CONFIG } from '@shopflow/shared';
import { Kafka, Producer, ProducerRecord } from 'kafkajs'

@Injectable()
export class MessageBrokerService implements OnModuleInit {
  private readonly sqs: SQS;
  private readonly kafka: Kafka;
  private readonly producer: Producer
  private readonly dlqProducer: Producer

  constructor() {
    this.sqs = new SQS({
      region: AWS_CONFIG.region,
      endpoint: AWS_CONFIG.endpoint,
      credentials: {
        accessKeyId: AWS_CONFIG.accessKeyId,
        secretAccessKey: AWS_CONFIG.secretAccessKey,
      },
    });

    this.kafka = new Kafka({
      brokers: [`${process.env.KAFKA_HOST || 'localhost'}:9092`]
    })

    this.producer = this.kafka.producer({
      allowAutoTopicCreation: false,
      retry: {
        retries: 3
      }
    })

    this.dlqProducer  = this.kafka.producer({
      retry: {
        retries: 3
      }
    })
  }

  async onModuleInit() {
    this.producer.connect()
    this.dlqProducer.connect()
  }

  async publishEvent(event: Event): Promise<void> {
    const kafkaParams: ProducerRecord = {
      topic: KAFKA_CONFIG.topics.requestReceived,
      messages: [
        { value: JSON.stringify(event)},
      ],
    }
    const sqsParams: SQS.SendMessageRequest = {
      QueueUrl: SQS_CONFIG.queueUrl,
      MessageBody: JSON.stringify({
        ...event,
        timestamp: event.timestamp.toISOString(),
      }),
      MessageAttributes: {
        EventType: {
          DataType: 'String',
          StringValue: event.eventType,
        },
        RequestId: {
          DataType: 'Number',
          StringValue: event.requestId.toString(),
        },
      },
    };

    try {
      // await this.sqs.sendMessage(params).promise();
     
      await this.producer.send(kafkaParams)
      console.log(`Event published: ${event.eventType} for request ${event.requestId}`);
    } catch (error) {
      try {
        const dlqParams: ProducerRecord = {
          topic: KAFKA_CONFIG.topics.deadLetter,
          messages: [
            { value: JSON.stringify({event, originalTopic: KAFKA_CONFIG.topics.requestReceived, error: error.stack})},
          ],
        }
        this.dlqProducer.send(dlqParams)
      } catch (error) {
        console.error('Failed to publish event to SQS:', error);
        //TODO implement add to DB
        throw error;
      }
    }
  }

  async publishInvoiceGenerated(requestId: string, invoiceId: number, pdfUrl: string, totalPrice: number): Promise<void> {
    await this.publishEvent({
      eventType: EventType.INVOICE_GENERATED,
      requestId,
      timestamp: new Date(),
      data: {
        invoiceId,
        pdfUrl,
        totalPrice,
      },
    });
  }

  async publishPaymentProcessed(requestId: string, chargeId: string, amount: number, customerId: string): Promise<void> {
    await this.publishEvent({
      eventType: EventType.PAYMENT_PROCESSED,
      requestId,
      timestamp: new Date(),
      data: {
        chargeId,
        amount,
        customerId,
      },
    });
  }

  async publishShippingCreated(requestId: string, trackingId: string, address: string): Promise<void> {
    await this.publishEvent({
      eventType: EventType.SHIPPING_CREATED,
      requestId,
      timestamp: new Date(),
      data: {
        trackingId,
        address,
      },
    });
  }

  async publishOrderCompleted(requestId: string, status: RequestStatus): Promise<void> {
    await this.publishEvent({
      eventType: EventType.ORDER_COMPLETED,
      requestId,
      timestamp: new Date(),
      data: {
        status,
      },
    });
  }
}
