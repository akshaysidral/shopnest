import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { errors as joseErrors, createRemoteJWKSet, jwtVerify } from "jose";
import type { Request } from "express";
import type { AuthenticatedUser } from "./authenticated-user.js";

type AuthenticatedRequest = Request & { user?: AuthenticatedUser };

@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly clientId: string;
  private readonly issuer: string;
  private readonly jwks: ReturnType<typeof createRemoteJWKSet>;

  constructor(config: ConfigService) {
    const userPoolId = config.getOrThrow<string>("COGNITO_USER_POOL_ID");
    const separator = userPoolId.indexOf("_");
    const region = userPoolId.slice(0, separator);
    if (separator <= 0 || !region || !userPoolId.slice(separator + 1)) {
      throw new Error(
        "COGNITO_USER_POOL_ID must include its region and pool ID"
      );
    }

    this.clientId = config.getOrThrow<string>("COGNITO_CLIENT_ID");
    this.issuer = `https://cognito-idp.${region}.amazonaws.com/${userPoolId}`;
    this.jwks = createRemoteJWKSet(
      new URL(`${this.issuer}/.well-known/jwks.json`)
    );
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const token =
      typeof authorization === "string"
        ? /^Bearer\s+(\S+)$/i.exec(authorization)?.[1]
        : undefined;

    if (!token) throw new UnauthorizedException();

    let payload;
    try {
      ({ payload } = await jwtVerify(token, this.jwks, {
        issuer: this.issuer,
      }));
    } catch (error) {
      if (error instanceof joseErrors.JOSEError) {
        throw new UnauthorizedException();
      }
      throw error;
    }

    if (payload.client_id !== this.clientId || typeof payload.sub !== "string") {
      throw new UnauthorizedException();
    }

    const groups = payload["cognito:groups"];
    if (
      groups !== undefined &&
      (!Array.isArray(groups) ||
        !groups.every((group) => typeof group === "string"))
    ) {
      throw new UnauthorizedException();
    }

    request.user = { id: payload.sub, groups: groups ?? [] };
    return true;
  }
}
