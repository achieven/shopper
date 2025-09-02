import { BaseModel, BaseDocument } from './base.model';
export interface ProductDocument extends BaseDocument {
    name: string;
    description: string;
    price: number;
    stock: number;
    category?: string;
    imageUrl?: string;
}
export declare class ProductModel extends BaseModel<ProductDocument> {
    constructor();
    findByName(name: string): Promise<ProductDocument | null>;
    findByCategory(category: string): Promise<ProductDocument[]>;
    findInStock(): Promise<ProductDocument[]>;
    createProduct(data: Omit<ProductDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<ProductDocument>;
    updateStock(id: string, newStock: number): Promise<ProductDocument | null>;
}
