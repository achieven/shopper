import { BaseModel, BaseDocument } from './base.model';
export interface UserDocument extends BaseDocument {
    email: string;
    address: string;
    name?: string;
    phone?: string;
}
export declare class UserModel extends BaseModel<UserDocument> {
    constructor();
    findByEmail(email: string): Promise<UserDocument | null>;
    createUser(data: Omit<UserDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserDocument>;
}
