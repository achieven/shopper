import { CreateRequestDto } from '@shopflow/shared';
import { MessageBrokerService } from './message-broker.service';
export declare class RequestsService {
    private readonly messageBrokerService;
    private requestModel;
    private requestItemModel;
    private outboxModel;
    private productModel;
    constructor(messageBrokerService: MessageBrokerService);
    private initializeModels;
    create(createRequestDto: CreateRequestDto): Promise<any>;
    findAll(): Promise<any[]>;
    findById(id: string): Promise<any>;
    findByUserId(userId: string): Promise<any[]>;
}
