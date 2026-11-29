import {
  Inject,
  Injectable,
  ServiceUnavailableException,
} from "@nestjs/common";
import type { ImageUploadSignature } from "@ankari/contracts";
import { v2 as cloudinary } from "cloudinary";
import { APP_CONFIG, type AppConfig } from "../../../common/config/app-config";

export const UPLOAD_FOLDER = "ankari/products";

@Injectable()
export class UploadsService {
  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {}

  /** Parameters for a direct, signed browser upload. The API secret never leaves the server. */
  signature(now: number = Date.now()): ImageUploadSignature {
    const settings = this.config.cloudinary;
    if (!settings) {
      throw new ServiceUnavailableException(
        "Image uploads are not configured: set the ANKARI_CLOUDINARY_* variables",
      );
    }
    const timestamp = Math.floor(now / 1000);
    return {
      uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(settings.cloudName)}/image/upload`,
      apiKey: settings.apiKey,
      timestamp,
      signature: cloudinary.utils.api_sign_request(
        { folder: UPLOAD_FOLDER, timestamp },
        settings.apiSecret,
      ),
      folder: UPLOAD_FOLDER,
    };
  }
}
