import { Controller, HttpCode, Inject, Post, UseGuards } from "@nestjs/common";
import type { ImageUploadSignature } from "@ankari/contracts";
import { AdminAuthGuard } from "../../../common/auth/admin-auth.guard";
import { UploadsService } from "../services/uploads.service";

@Controller("admin/uploads")
@UseGuards(AdminAuthGuard)
export class AdminUploadsController {
  constructor(
    @Inject(UploadsService) private readonly service: UploadsService,
  ) {}

  // Creates nothing server-side, so 200 rather than 201.
  @Post("signature")
  @HttpCode(200)
  signature(): ImageUploadSignature {
    return this.service.signature();
  }
}
