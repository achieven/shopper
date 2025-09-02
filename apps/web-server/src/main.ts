import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import * as session from 'express-session';
import RedisStore from 'connect-redis';
import { Redis } from 'ioredis';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Create Redis client
  const redisHost = process.env.REDIS_HOST || 'localhost'
  const redisPort = parseInt(process.env.REDIS_PORT) || 6379
  const redisClient: Redis = new Redis(redisPort, redisHost);

  // Configure session with Redis store
  // app.use(
  //   session({
  //     store: new RedisStore({ client: redisClient }),
  //     secret: process.env.SESSION_SECRET || 'shopflow-secret',
  //     resave: false,
  //     saveUninitialized: false,
  //     cookie: {
  //       secure: process.env.NODE_ENV === 'production',
  //       httpOnly: true,
  //       maxAge: 24 * 60 * 60 * 1000, // 24 hours
  //     },
  //   }),
  // );

  // Enable CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
  }));

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`Web server is running on port ${port}`);
}

bootstrap();
