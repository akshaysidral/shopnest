import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { configure as serverlessExpress } from "@codegenie/serverless-express";
import type { Handler } from "aws-lambda";
import { AppModule } from "./app.module.js";
import { DynamoExceptionFilter } from "./common/dynamo-exception.filter.js";

let cached: Handler | undefined;

async function bootstrap(): Promise<Handler> {
  const app = await NestFactory.create(AppModule, {
    logger: ["log", "warn", "error"],
  });
  app.useGlobalFilters(new DynamoExceptionFilter());
  await app.init();
  return serverlessExpress({
    app: app.getHttpAdapter().getInstance(),
  }) as Handler;
}

export const handler: Handler = async (event, context, callback) => {
  cached ??= await bootstrap();
  return cached(event, context, callback);
};
