import { ConflictException, HttpStatus } from "@nestjs/common";
import { ExecutionContextHost } from "@nestjs/core/helpers/execution-context-host";
import { DynamoExceptionFilter } from "./dynamo-exception.filter.js";

describe("DynamoExceptionFilter", () => {
  const filter = new DynamoExceptionFilter();

  function responseHost() {
    const response = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    const host = new ExecutionContextHost([{}, response, () => undefined]);
    return { host, response };
  }

  it("preserves standard Nest HTTP error responses", () => {
    const { host, response } = responseHost();
    filter.catch(new ConflictException("Conflict"), host);

    expect(response.status).toHaveBeenCalledWith(HttpStatus.CONFLICT);
    expect(response.json).toHaveBeenCalledWith({
      message: "Conflict",
      error: "Conflict",
      statusCode: HttpStatus.CONFLICT,
    });
  });

  it("maps DynamoDB conditional conflicts to HTTP 409", () => {
    const { host, response } = responseHost();
    filter.catch({ name: "ConditionalCheckFailedException" }, host);

    expect(response.status).toHaveBeenCalledWith(HttpStatus.CONFLICT);
    expect(response.json).toHaveBeenCalledWith({
      message: "Conflict (stock or duplicate request)",
    });
  });
});
