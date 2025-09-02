import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EmailService } from './email.service';
import { SqsConsumerService } from './sqs-consumer.service';
import { EmailTemplateService } from './email-template.service';
import { initializeOttoman } from '@shopflow/shared';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  providers: [EmailService, SqsConsumerService, EmailTemplateService],
})
export class AppModule implements OnModuleInit {
  async onModuleInit() {
    await initializeOttoman();
  }
}
