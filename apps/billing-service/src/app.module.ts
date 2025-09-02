import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BillingService } from './billing.service';
import { SqsConsumerService } from './sqs-consumer.service';
import { StripeService } from './stripe.service';
import { initializeOttoman } from '@shopflow/shared';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  providers: [BillingService, SqsConsumerService, StripeService],
})
export class AppModule implements OnModuleInit {
  async onModuleInit() {
    await initializeOttoman();
  }
}
