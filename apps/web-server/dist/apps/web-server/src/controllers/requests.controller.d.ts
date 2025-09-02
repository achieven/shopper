import { RequestsService } from '../services/requests.service';
import { CreateRequestDto } from '@shopflow/shared';
export declare class RequestsController {
    private readonly requestsService;
    constructor(requestsService: RequestsService);
    create(createRequestDto: CreateRequestDto): Promise<any>;
}
