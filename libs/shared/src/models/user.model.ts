import { Schema } from 'ottoman';
import { BaseModel, BaseDocument } from './base.model';

export interface UserDocument extends BaseDocument {
  email: string;
  address: string;
  name?: string;
  phone?: string;
}

export class UserModel extends BaseModel<UserDocument> {
  constructor() {
    const userSchema = new Schema({
      id: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      address: { type: String, required: true },
      name: { type: String, required: false },
      phone: { type: String, required: false },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
    });

    super(userSchema, 'User');
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return await this.findOne({ email });
  }

  async createUser(data: Omit<UserDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserDocument> {
    const id = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return await this.create({
      ...data,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
}
