import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import { AuditoriaInterceptor } from './auditorias/auditorias.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );
  app.setGlobalPrefix('api');
  app.useGlobalInterceptors(app.get(AuditoriaInterceptor));
  app.enableCors({
    origin: ['http://172.31.11.94:4017', 'http://localhost:3000', 'https://declaracionpatrimonial.pruebas.tlajomulco.gob.mx', 'https://declaracionpatrimonial.tlajomulco.gob.mx'],
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  const config = new DocumentBuilder()
    .setTitle('Declaración Patrimonial')
    .setDescription(
      'Documentación de la API para el sistema de declaración patrimonial',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      filter: true,
      showRequestDurations: true,
    },
  });
  app.use(cookieParser());
  const port = process.env.PORT || 3001;
  await app.listen(port, '0.0.0.0');
}
bootstrap();
