import { z } from "zod";

export const orderStatuses = [
  "pending",
  "confirmed",
  "delivered",
  "cancelled",
] as const;
export const orderStatusSchema = z.enum(orderStatuses);

/**
 * Peruvian mobile: 9 digits starting with 9, optionally prefixed by +51 / 51.
 * Spaces, dashes and parentheses are ignored. Normalized to "51XXXXXXXXX".
 */
const peruvianMobileSchema = z
  .string()
  .transform((raw) => raw.replace(/[\s\-()]/g, ""))
  .pipe(
    z.string().regex(/^(?:\+?51)?9\d{8}$/, "Enter a Peruvian mobile number"),
  )
  .transform((digits) => `51${digits.slice(-9)}`);

export const orderRequestInputSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: peruvianMobileSchema,
  productSlug: z.string().min(1).max(120),
  quantity: z.number().int().min(1).max(50),
  desiredDate: z.iso.date(),
  notes: z.string().trim().max(500).optional(),
});

export const orderRequestCreatedSchema = z.object({
  id: z.string(),
  whatsappUrl: z.url(),
});

export const orderRequestSchema = z.object({
  id: z.string(),
  customerName: z.string(),
  phone: z.string(),
  productSlug: z.string(),
  productName: z.string(),
  quantity: z.number().int(),
  desiredDate: z.string(),
  notes: z.string().nullable(),
  status: orderStatusSchema,
  createdAt: z.string(),
});

export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type OrderRequestInput = z.input<typeof orderRequestInputSchema>;
export type OrderRequestParsed = z.output<typeof orderRequestInputSchema>;
export type OrderRequestCreated = z.infer<typeof orderRequestCreatedSchema>;
export type OrderRequest = z.infer<typeof orderRequestSchema>;
