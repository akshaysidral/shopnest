import { UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ExecutionContextHost } from "@nestjs/core/helpers/execution-context-host";
import { JwtAuthGuard } from "./jwt-auth.guard.js";

describe("JwtAuthGuard", () => {
  const config = new ConfigService({
    COGNITO_USER_POOL_ID: "ap-south-1_example",
    COGNITO_CLIENT_ID: "client-id",
  });
  const guard = new JwtAuthGuard(config);

  it.each([undefined, "Basic token", "Bearer"])(
    "rejects a missing or malformed bearer header: %s",
    async (authorization) => {
      const request = { headers: { authorization } };
      const context = new ExecutionContextHost([request, {}, () => undefined]);

      await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
        UnauthorizedException
      );
    }
  );
});
