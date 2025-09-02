import { Injectable } from '@nestjs/common';
import { 
  RequestModel, 
  RequestItemModel, 
  OutboxMessageModel, 
  ProductModel,
  CreateRequestDto, 
  EventType, 
  RequestStatus 
} from '@shopflow/shared';
import { MessageBrokerService } from './message-broker.service';

@Injectable()
export class RequestsService {
  private requestModel: RequestModel;
  private requestItemModel: RequestItemModel;
  private outboxModel: OutboxMessageModel;
  private productModel: ProductModel;

  constructor(
    private readonly messageBrokerService: MessageBrokerService,
  ) {
    this.initializeModels();
  }

  private initializeModels() {
    this.requestModel = new RequestModel();
    this.requestItemModel = new RequestItemModel();
    this.productModel = new ProductModel();
    this.outboxModel = new OutboxMessageModel();
    
  }

  async create(createRequestDto: CreateRequestDto): Promise<any> {
    try {
      // Get products with prices
      const productIds = createRequestDto.products.map(p => p.id);
      let promises = []
      for (let id of productIds) {
        promises.push(this.productModel.findById(id))
      }
      const products = await Promise.all(promises);
      
      // Calculate total price
      const totalPrice = createRequestDto.products.reduce((sum, item) => {
        const product = products.find(p => p?.id === item.id);
        return sum + (product?.price || 0) * item.quantity;
      }, 0);

      // Create request
      // const request = await this.requestModel.createRequest({
      //   userId: createRequestDto.userId,
      //   totalPrice,
      //   status: RequestStatus.PENDING,
      // });

      // // Create request items
      // const requestItems = await Promise.all(
      //   createRequestDto.products.map(async (item) => {
      //     const product = products.find(p => p?.id === item.id);
      //     return this.requestItemModel.createRequestItem({
      //       requestId: request.id,
      //       productId: item.id,
      //       quantity: item.quantity,
      //       price: product?.price || 0,
      //       totalPrice: (product?.price || 0) * item.quantity,
      //     });
      //   })
      // );

      // // Create outbox message
      // const outboxMessage = await this.outboxModel.createOutboxMessage({
      //   eventType: EventType.REQUEST_CREATED,
      //   eventData: {
      //     userId: createRequestDto.userId,
      //     totalPrice,
      //     products: createRequestDto.products.map(item => {
      //       const product = products.find(p => p?.id === item.id);
      //       return {
      //         id: item.id,
      //         quantity: item.quantity,
      //         price: product?.price || 0,
      //       };
      //     }),
      //   },
      //   status: 'pending',
      //   retryCount: 0,
      //   maxRetries: 3,
      // });

      // Publish to message broker
      try {
        await this.messageBrokerService.publishEvent({
          eventType: EventType.REQUEST_CREATED,
          requestId: '1',
          timestamp: new Date(),
          data: {
            userId: createRequestDto.userId,
            totalPrice,
            products: createRequestDto.products,
          }
        });

        // Mark as published
        // await this.outboxModel.markAsSent(outboxMessage.id);
      } catch (error) {
        console.error('Failed to publish to message broker:', error);
        // Message will be retried by outbox processor
      }

      // return request;
    } catch (error) {
      throw error;
    }
  }

  async findAll(): Promise<any[]> {
    return this.requestModel.findAll();
  }

  async findById(id: string): Promise<any> {
    return this.requestModel.findById(id);
  }

  async findByUserId(userId: string): Promise<any[]> {
    return this.requestModel.findByUserId(userId);
  }
}
