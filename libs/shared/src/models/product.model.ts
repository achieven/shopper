import { Schema } from 'ottoman';
import { BaseModel, BaseDocument } from './base.model';

export interface ProductDocument extends BaseDocument {
  name: string;
  description: string;
  price: number;
  stock: number;
  category?: string;
  imageUrl?: string;
}

export class ProductModel extends BaseModel<ProductDocument> {
  constructor() {
    const productSchema = new Schema({
      id: { type: String, required: true },
      name: { type: String, required: true },
      description: { type: String, required: true },
      price: { type: Number, required: true },
      stock: { type: Number, required: true, default: 0 },
      category: { type: String, required: false },
      imageUrl: { type: String, required: false },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
    });

    super(productSchema, 'Product');
  }

  async findByName(name: string): Promise<ProductDocument | null> {
    return await this.findOne({ name });
  }

  async findByCategory(category: string): Promise<ProductDocument[]> {
    return await this.find({ category });
  }

  async findInStock(): Promise<ProductDocument[]> {
    return await this.find({ stock: { $gt: 0 } });
  }

  async createProduct(data: Omit<ProductDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<ProductDocument> {
    const id = `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return await this.create({
      ...data,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async updateStock(id: string, newStock: number): Promise<ProductDocument | null> {
    return await this.updateById(id, { stock: newStock, updatedAt: new Date() });
  }
}
