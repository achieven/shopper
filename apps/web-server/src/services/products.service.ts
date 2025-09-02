import { Injectable } from '@nestjs/common';
import { ProductModel } from '@shopflow/shared';

@Injectable()
export class ProductsService {
  private productModel: ProductModel;

  constructor() {
    this.productModel = new ProductModel();
  }

  async findAll(): Promise<any[]> {
    return this.productModel.findAll();
  }

  async findByIds(ids: string[]): Promise<any[]> {
    const products = await Promise.all(
      ids.map(id => this.productModel.findById(id))
    );
    return products.filter(product => product !== null);
  }

  async create(productData: any): Promise<any> {
    return this.productModel.createProduct(productData);
  }

  async findById(id: string): Promise<any> {
    return this.productModel.findById(id);
  }
}
