import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request } from "express";
import { APP_CONFIG, type AppConfig } from "../config/app-config";
import { verifySession, type SessionClaims } from "./session-token";

export type AdminRequest = Request & { adminSession?: SessionClaims };

function bearerToken(request: Request): string | null {
  const header = request.headers.authorization;
  if (typeof header !== "string") {
    return null;
  }
  const match = /^Bearer (\S+)$/i.exec(header);
  return match ? (match[1] as string) : null;
}

/** Lets through only a valid, unexpired token issued for the configured admin. */
@Injectable()
export class AdminAuthGuard implements CanActivate {
  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AdminRequest>();
    const token = bearerToken(request);
    const claims = token
      ? verifySession(token, this.config.admin.authSecret)
      : null;
    // The e-mail check revokes every session when ANKARI_ADMIN_EMAIL changes.
    if (!claims || claims.email !== this.config.admin.email) {
      throw new UnauthorizedException("No autorizado");
    }
    request.adminSession = claims;
    return true;
  }
}
