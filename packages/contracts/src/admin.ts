import { z } from "zod";
import { categorySchema, productSchema } from "./catalog";
import { orderStatusSchema } from "./orders";

export const adminLoginInputSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
});

/** Returned by POST /api/admin/auth/login; sent back as `Authorization: Bearer <token>`. */
export const adminSessionSchema = z.object({
  token: z.string().min(1),
  expiresAt: z.iso.datetime(),
  email: z.email(),
});

export const adminProductSchema = productSchema.extend({
  isActive: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

/** Category ids are fixed by the catalog contract; only their content is editable. */
export const categoryUpdateSchema = categorySchema
  .pick({ name: true, description: true, image: true })
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field to update",
  });

export const orderStatusUpdateSchema = z.object({ status: orderStatusSchema });

export const adminOrderListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  status: orderStatusSchema.optional(),
});

/** Parameters for a signed direct browser upload to Cloudinary. */
export const imageUploadSignatureSchema = z.object({
  uploadUrl: z.url(),
  apiKey: z.string().min(1),
  timestamp: z.number().int(),
  signature: z.string().min(1),
  folder: z.string().min(1),
});

export type AdminLoginInput = z.infer<typeof adminLoginInputSchema>;
export type AdminSession = z.infer<typeof adminSessionSchema>;
export type AdminProduct = z.infer<typeof adminProductSchema>;
export type CategoryUpdate = z.infer<typeof categoryUpdateSchema>;
export type OrderStatusUpdate = z.infer<typeof orderStatusUpdateSchema>;
export type AdminOrderListQuery = z.infer<typeof adminOrderListQuerySchema>;
export type ImageUploadSignature = z.infer<typeof imageUploadSignatureSchema>;
