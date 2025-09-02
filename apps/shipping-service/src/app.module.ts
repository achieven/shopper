import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ShippingService } from './shipping.service';
import { SqsConsumerService } from './sqs-consumer.service';
import { ShippingPartnerService } from './shipping-partner.service';
import { initializeOttoman } from '@shopflow/shared';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  providers: [ShippingService, SqsConsumerService, ShippingPartnerService],
})
export class AppModule implements OnModuleInit {
  async onModuleInit() {
    await initializeOttoman();
  }
}
