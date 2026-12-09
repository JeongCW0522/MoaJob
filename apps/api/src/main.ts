import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  // 웹 dev 서버가 3000 을 쓰므로 8000 을 기본값으로 둔다.
  await app.listen(process.env.PORT ?? 8000);
}
await bootstrap();
