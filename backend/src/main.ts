import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { validationExceptionFactory } from './common/filters/validation-exception.factory';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const port = configService.get<number>('PORT', 4000);
  const frontendUrl = configService.getOrThrow<string>('FRONTEND_URL');

  app.setGlobalPrefix('api/v1');

  app.enableShutdownHooks();

  app.useGlobalFilters(new AllExceptionsFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: validationExceptionFactory,
    }),
  );

  app.enableCors({
    origin: [frontendUrl],
    credentials: true,
  });

  app.use(cookieParser());

  // DEV ONLY - removed in issue #21
  const swaggerConfig = new DocumentBuilder()
    .setTitle('TeamDesk API')
    .setDescription('TeamDesk backend API documentation')
    .setVersion('1.0')
    .addApiKey(
      {
        type: 'apiKey',
        in: 'header',
        name: 'x-dev-user-id',
      },
      'x-dev-user-id',
    )
    .addCookieAuth('teamdesk_token', {
      type: 'apiKey',
      in: 'cookie',
      name: 'teamdesk_token',
    })
    .addSecurityRequirements('x-dev-user-id')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);
}

void bootstrap();
