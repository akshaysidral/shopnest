import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import type { Response } from "express";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

@Catch()
export class DynamoExceptionFilter implements ExceptionFilter<unknown> {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      response.status(exception.getStatus()).json(exception.getResponse());
      return;
    }

    if (
      isRecord(exception) &&
      (exception.name === "ConditionalCheckFailedException" ||
        exception.name === "TransactionCanceledException")
    ) {
      response
        .status(HttpStatus.CONFLICT)
        .json({ message: "Conflict (stock or duplicate request)" });
      return;
    }

    console.error(exception);
    response
      .status(HttpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "Internal error" });
  }
}
