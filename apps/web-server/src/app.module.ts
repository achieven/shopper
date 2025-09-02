import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ProductsController } from './controllers/products.controller';
import { RequestsController } from './controllers/requests.controller';
import { ProductsService } from './services/products.service';
import { RequestsService } from './services/requests.service';
import { MessageBrokerService } from './services/message-broker.service';
import { initializeOttoman } from '@shopflow/shared';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [ProductsController, RequestsController],
  providers: [ProductsService, RequestsService, MessageBrokerService],
})
export class AppModule implements OnModuleInit {
  async onModuleInit() {
    await initializeOttoman();
  }
}
