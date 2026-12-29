import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.getHttpAdapter().getInstance().set('trust proxy', 1); // IP asli di balik proxy hosting (rate limit)
  // Hanya origin frontend yang terdaftar yang boleh memanggil API (pisahkan dengan koma)
  app.enableCors({ origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',') });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Backend berjalan di port ${port}`);
}
bootstrap();
