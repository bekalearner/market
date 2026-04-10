import { config } from 'dotenv';
import { resolve } from 'path';
config({ path: resolve(__dirname, '../../../.env') });

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { DomainExceptionFilter } from './presentation/filters/domain-exception.filter';
import { TransformInterceptor } from './presentation/interceptors/transform.interceptor';
import * as express from 'express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: [
      process.env.WEB_URL || 'http://localhost:3000',
      process.env.ADMIN_URL || 'http://localhost:3001',
    ],
    credentials: true,
  });

  // Swagger — only in development
  if (process.env.NODE_ENV !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Market API')
      .setDescription('E-commerce API для магазина товаров для дома')
      .setVersion('1.0')
      .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'JWT')
      .addTag('Products', 'Товары')
      .addTag('Categories', 'Категории товаров')
      .addTag('Filters', 'Фильтры каталога')
      .addTag('Search', 'Поиск')
      .addTag('Orders', 'Заказы')
      .addTag('Promo', 'Промокоды')
      .addTag('FAQ', 'Часто задаваемые вопросы')
      .addTag('Content', 'Баннеры, доставка, оплата, настройки')
      .addTag('Auth', 'Авторизация')
      .addTag('Admin / Products', 'Управление товарами')
      .addTag('Admin / Categories', 'Управление категориями')
      .addTag('Admin / AttributeGroups', 'Управление атрибутами')
      .addTag('Admin / Category AttributeGroups', 'Привязка атрибутов к категориям')
      .addTag('Admin / Orders', 'Управление заказами')
      .addTag('Admin / Banners', 'Управление баннерами')
      .addTag('Admin / FAQ', 'Управление FAQ')
      .addTag('Admin / Promo Codes', 'Управление промокодами')
      .addTag('Admin / Delivery', 'Способы доставки')
      .addTag('Admin / Payment', 'Способы оплаты')
      .addTag('Admin / Users', 'Управление пользователями')
      .addTag('Admin / Settings', 'Настройки магазина')
      .addTag('Admin / About', 'О компании')
      .addTag('Admin / Reports', 'Отчёты')
      .addTag('Admin / Dashboard', 'Дашборд')
      .addTag('Admin / Upload', 'Загрузка файлов')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',
      },
    });
  }

  app.useGlobalFilters(new DomainExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  const uploadDir = process.env.UPLOAD_DIR || './uploads';
  app.use('/uploads', express.static(join(process.cwd(), uploadDir)));

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: true },
  }));

  const port = process.env.API_PORT || 4000;
  await app.listen(port);
  console.log(`Market API running on port ${port}`);
  console.log(`Swagger docs: http://localhost:${port}/api/docs`);
}
bootstrap();
