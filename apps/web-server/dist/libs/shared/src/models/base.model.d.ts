import { Schema, Document, ModelTypes } from 'ottoman';
export interface BaseDocument extends Document {
    id: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare abstract class BaseModel<T extends BaseDocument> {
    protected schema: Schema;
    protected model: ModelTypes<T>;
    constructor(schema: Schema, modelName: string);
    findById(id: string): Promise<T | null>;
    findAll(): Promise<T[]>;
    create(data: Partial<T>): Promise<T>;
    updateById(id: string, data: Partial<T>): Promise<T | null>;
    deleteById(id: string): Promise<boolean>;
    findOne(filter: any): Promise<T | null>;
    find(filter: any): Promise<T[]>;
}
