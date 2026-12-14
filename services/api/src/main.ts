import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule, ObserveInstrument } from "./app.module.js";
import { DynamoExceptionFilter } from "./common/dynamo-exception.filter.js";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.useGlobalFilters(new DynamoExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle("ShopNest API")
    .addBearerAuth()
    .build();
  SwaggerModule.setup(
    "docs",
    app,
    SwaggerModule.createDocument(app, swaggerConfig)
  );

  await app.listen(process.env.PORT ?? 3001);
}

await bootstrap();
