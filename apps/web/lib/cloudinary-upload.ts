import type { ImageUploadSignature } from "@ankari/contracts";

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/** Fields Cloudinary expects for a signed direct upload. */
export function buildUploadFormData(
  file: Blob,
  signature: ImageUploadSignature,
): FormData {
  const data = new FormData();
  data.append("file", file);
  data.append("api_key", signature.apiKey);
  data.append("timestamp", String(signature.timestamp));
  data.append("signature", signature.signature);
  data.append("folder", signature.folder);
  return data;
}

/** Returns a Spanish message when the file cannot be uploaded, else null. */
export function validateImageFile(file: {
  type: string;
  size: number;
}): string | null {
  if (!file.type.startsWith("image/")) return "El archivo debe ser una imagen.";
  if (file.size > MAX_IMAGE_BYTES) {
    return "La imagen no puede pesar más de 10 MB.";
  }
  return null;
}

/** Whether the text is an http(s) URL (used by the paste-URL fallback). */
export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** Posts the file straight to Cloudinary and returns its `secure_url`. */
export async function uploadToCloudinary(
  file: Blob,
  signature: ImageUploadSignature,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const response = await fetchImpl(signature.uploadUrl, {
    method: "POST",
    body: buildUploadFormData(file, signature),
  });

  const body: unknown = await response.json().catch(() => null);
  const secureUrl =
    typeof body === "object" && body !== null
      ? (body as { secure_url?: unknown }).secure_url
      : undefined;

  if (!response.ok || typeof secureUrl !== "string") {
    throw new Error("Cloudinary rechazó la subida. Inténtalo de nuevo.");
  }
  return secureUrl;
}
