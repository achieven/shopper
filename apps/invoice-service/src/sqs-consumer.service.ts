import { Injectable, OnModuleInit } from '@nestjs/common';
import { Kafka, Consumer, Producer, Admin, ConfigResourceTypes, ConsumerConfig } from 'kafkajs'
import { SQS } from 'aws-sdk';
import { EventType, SQS_CONFIG, AWS_CONFIG, KAFKA_CONFIG } from '@shopflow/shared';
import { InvoiceService } from './services/invoice/invoice.service';

async function wait(ms: number = 11000) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

@Injectable()
export class SqsConsumerService implements OnModuleInit {
  private readonly sqs: SQS;
  private readonly kafka: Kafka;
  private readonly consumer: Consumer;
  private readonly producer: Producer;
  private readonly consumerConfig: ConsumerConfig;

  constructor(
    private readonly invoiceService: InvoiceService,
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
      groupId: 'test-group',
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
    // await this.startPolling();

    await this.consumer.connect()
    await this.producer.connect()
    await this.consumer.subscribe({ topic: KAFKA_CONFIG.topics.requestReceived, fromBeginning: true })

    let counter = 0
    await this.consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        console.log('invoice service')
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
    console.log('Starting SQS polling for Invoice Service...');
    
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

      console.log(`Processing message: ${eventType} for request ${requestId}`);

      if (eventType === EventType.REQUEST_CREATED) {
        await this.invoiceService.processInvoiceGeneration(requestId);
      }

      // Delete the message after successful processing
      await this.deleteMessage(message.ReceiptHandle);
    } catch (error) {
      console.error('Error processing message:', error);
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
      console.log('Message deleted successfully');
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  }
}
