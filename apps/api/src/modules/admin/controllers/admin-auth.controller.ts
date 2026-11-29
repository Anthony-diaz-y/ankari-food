import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";
import type { AdminSession } from "@ankari/contracts";
import {
  AdminAuthGuard,
  type AdminRequest,
} from "../../../common/auth/admin-auth.guard";
import { AdminAuthService } from "../services/admin-auth.service";

@Controller("admin/auth")
export class AdminAuthController {
  constructor(
    @Inject(AdminAuthService) private readonly service: AdminAuthService,
  ) {}

  // The only public admin route; throttled per IP.
  @Post("login")
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  login(@Body() body: unknown): Promise<AdminSession> {
    return this.service.login(body);
  }

  @Get("me")
  @UseGuards(AdminAuthGuard)
  me(@Req() request: AdminRequest): { email: string; expiresAt: string } {
    const session = request.adminSession;
    return {
      email: session?.email ?? "",
      expiresAt: new Date((session?.exp ?? 0) * 1000).toISOString(),
    };
  }
}
