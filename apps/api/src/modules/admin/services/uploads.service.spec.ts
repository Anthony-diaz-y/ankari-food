import { createHash } from "node:crypto";
import { ServiceUnavailableException } from "@nestjs/common";
import { imageUploadSignatureSchema } from "@ankari/contracts";
import { describe, expect, it } from "vitest";
import { CLOUDINARY_ENV } from "../../../../test/admin-app";
import { loadConfig } from "../../../common/config/app-config";
import { UploadsService } from "./uploads.service";

const configured = new UploadsService(
  loadConfig({ ...process.env, ...CLOUDINARY_ENV }),
);

describe("UploadsService.signature", () => {
  it("signs folder and timestamp as Cloudinary documents (sha1 of the sorted params + secret)", () => {
    const now = 1_700_000_123_456;
    const result = configured.signature(now);
    const expected = createHash("sha1")
      .update(
        `folder=ankari/products&timestamp=1700000123${CLOUDINARY_ENV.ANKARI_CLOUDINARY_API_SECRET}`,
      )
      .digest("hex");
    expect(result).toEqual({
      uploadUrl: "https://api.cloudinary.com/v1_1/demo-cloud/image/upload",
      apiKey: CLOUDINARY_ENV.ANKARI_CLOUDINARY_API_KEY,
      timestamp: 1_700_000_123,
      signature: expected,
      folder: "ankari/products",
    });
    expect(imageUploadSignatureSchema.safeParse(result).success).toBe(true);
  });

  it("never exposes the API secret", () => {
    expect(JSON.stringify(configured.signature())).not.toContain(
      CLOUDINARY_ENV.ANKARI_CLOUDINARY_API_SECRET,
    );
  });

  it("uses the current time by default", () => {
    const before = Math.floor(Date.now() / 1000);
    const { timestamp } = configured.signature();
    expect(timestamp).toBeGreaterThanOrEqual(before);
    expect(timestamp).toBeLessThanOrEqual(before + 2);
  });

  it("answers 503 with a clear message when Cloudinary is not configured", () => {
    const unconfigured = new UploadsService(loadConfig(process.env));
    expect(() => unconfigured.signature()).toThrow(ServiceUnavailableException);
    expect(() => unconfigured.signature()).toThrow(/ANKARI_CLOUDINARY_/);
  });
});
