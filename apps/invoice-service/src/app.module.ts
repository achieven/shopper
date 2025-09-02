import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SqsConsumerService } from './sqs-consumer.service';
import { initializeOttoman } from '@shopflow/shared';
import { InvoiceModule } from './invoice/invoice.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    InvoiceModule,
  ],
  providers: [SqsConsumerService]
})
export class AppModule implements OnModuleInit {
  async onModuleInit() {
    await initializeOttoman();
  }
}
