import { Schema, Model, Document, ModelTypes, model } from 'ottoman';
import { ottoman } from '../ottoman-config';

let models: Map<string, ModelTypes> = new Map();

export interface BaseDocument extends Document {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export abstract class BaseModel<T extends BaseDocument> {
  protected schema: Schema;
  protected model: ModelTypes<T>;

  constructor(schema: Schema, modelName: string) {
    this.schema = schema;
    if (!models.has(modelName)) {
      this.model = model(modelName, schema, {collectionName: modelName});
      models.set(modelName, this.model);
    } else {
        this.model = models.get(modelName) as ModelTypes<T>;
    }
  }

  async findById(id: string): Promise<T | null> {
    try {
        // const newId = '4'
        // await this.model.create({id: newId, name: 'test', description: 'test', price: 100, stock: 100, category: 'test', imageUrl: 'test', createdAt: new Date(), updatedAt: new Date()});
        const res =  await this.model.findById(id)
        // const res2 =  await this.model.find({id: newId})
        const res3 =  await this.model.find({id: '3'})
        return res
    } catch (error) {
      if (error.message.includes('not found')) {
        return null;
      }
      throw error;
    }
  }

  async findAll(): Promise<T[]> {
    return await this.model.find({});
  }

  async create(data: Partial<T>): Promise<T> {
    return await this.model.create(data);
  }

  async updateById(id: string, data: Partial<T>): Promise<T | null> {
    try {
      return await this.model.findByIdAndUpdate(id, data, { new: true });
    } catch (error) {
      if (error.message.includes('not found')) {
        return null;
      }
      throw error;
    }
  }

  async deleteById(id: string): Promise<boolean> {
    try {
      await this.model.findByIdAndDelete(id);
      return true;
    } catch (error) {
      if (error.message.includes('not found')) {
        return false;
      }
      throw error;
    }
  }

  async findOne(filter: any): Promise<T | null> {
    try {
      const results = await this.model.find(filter, { limit: 1 });
      return results.length > 0 ? results[0] : null;
    } catch (error) {
      throw error;
    }
  }

  async find(filter: any): Promise<T[]> {
    return await this.model.find(filter);
  }
}
