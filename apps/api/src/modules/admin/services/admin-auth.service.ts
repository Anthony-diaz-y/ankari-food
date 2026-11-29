import { createHash, timingSafeEqual } from "node:crypto";
import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { adminLoginInputSchema, type AdminSession } from "@ankari/contracts";
import {
  DUMMY_PASSWORD_HASH,
  PASSWORD_VERIFIER,
  type PasswordVerifier,
} from "../../../common/auth/password";
import { signSession } from "../../../common/auth/session-token";
import { APP_CONFIG, type AppConfig } from "../../../common/config/app-config";
import { parseWith } from "../../../common/utils/parse-body";

function sameText(a: string, b: string): boolean {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

@Injectable()
export class AdminAuthService {
  constructor(
    @Inject(APP_CONFIG) private readonly config: AppConfig,
    @Inject(PASSWORD_VERIFIER) private readonly verify: PasswordVerifier,
  ) {}

  /**
   * One generic 401 for any mismatch. The argon2 verification always runs (against a
   * dummy hash when the e-mail is wrong) so the response time does not reveal the e-mail.
   */
  async login(body: unknown, now: number = Date.now()): Promise<AdminSession> {
    const input = parseWith(adminLoginInputSchema, body);
    const emailMatches = sameText(input.email, this.config.admin.email);
    const passwordMatches = await this.verify(
      emailMatches ? this.config.admin.passwordHash : DUMMY_PASSWORD_HASH,
      input.password,
    );
    if (!emailMatches || !passwordMatches) {
      throw new UnauthorizedException("Credenciales inválidas");
    }
    const { token, expiresAt } = signSession(
      { email: this.config.admin.email },
      this.config.admin.authSecret,
      this.config.admin.tokenTtlHours * 3600,
      now,
    );
    return {
      token,
      expiresAt: expiresAt.toISOString(),
      email: this.config.admin.email,
    };
  }
}
