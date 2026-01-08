import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import * as express from "express";
import { join } from "path";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Configurar limite de payload para upload de avatars
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  // Servir arquivos estáticos da pasta public
  app.useStaticAssets(join(__dirname, "..", "public"), {
    prefix: "/",
  });

  // Libera CORS para o frontend - permite qualquer origem
  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Remove propriedades que não estão no DTO
      forbidNonWhitelisted: true, // Lança um erro se propriedades não permitidas forem enviadas
      transform: true, // Transforma os dados de entrada para os tipos definidos nos DTOs
      transformOptions: {
        enableImplicitConversion: true, // Permite conversão implícita de tipos, como string para number
      },
    })
  );
  const configService = app.get(ConfigService);
  await app.listen(configService.get<number>("BACKEND_PORT", 6969), "0.0.0.0");
}
bootstrap();
