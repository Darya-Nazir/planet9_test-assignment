import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.setGlobalPrefix('api', { exclude: ['graphql'] });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Multi-Chain Portfolio API')
    .setDescription('API для просмотра балансов криптовалютных кошельков в нескольких блокчейн-сетях (Ethereum, Polygon, BSC, Solana)')
    .setVersion('1.0')
    .addTag('chains', 'Сети и токены')
    .addTag('portfolio', 'Балансы кошельков')
    .addTag('prices', 'Цены токенов')
    .addTag('transactions', 'История транзакций')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Server running on http://localhost:${port}`);
  console.log(`Swagger docs: http://localhost:${port}/docs`);
  console.log(`GraphQL playground: http://localhost:${port}/graphql`);
}
bootstrap();
