import { z } from "zod";

export const categoryIds = ["comidas", "postres", "arreglos"] as const;
export const occasionIds = [
  "regalo",
  "cumpleanos",
  "celebracion",
  "compartir",
  "desayuno",
] as const;

export const categoryIdSchema = z.enum(categoryIds);
export const occasionIdSchema = z.enum(occasionIds);

export const categorySchema = z.object({
  id: categoryIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  image: z.string().min(1),
});

export const occasionSchema = z.object({
  id: occasionIdSchema,
  name: z.string().min(1),
});

const slugSchema = z
  .string()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case");

const productFields = {
  slug: slugSchema,
  name: z.string().trim().min(1).max(120),
  category: categoryIdSchema,
  description: z.string().trim().min(1).max(500),
  detail: z.string().trim().min(1).max(2000),
  includes: z.array(z.string().trim().min(1).max(200)).max(20),
  notes: z.array(z.string().trim().min(1).max(200)).max(20),
  price: z.number().positive(),
  comparePrice: z.number().positive().optional(),
  unit: z.string().trim().min(1).max(60),
  images: z.array(z.string().min(1)).min(1).max(10),
  occasions: z.array(occasionIdSchema).max(occasionIds.length),
  favorite: z.boolean().optional(),
};

export const productSchema = z.object({
  id: z.string().min(1),
  ...productFields,
});

/** Payload to create or replace a product; the server owns the id. */
export const productInputSchema = z
  .object(productFields)
  .refine((p) => p.comparePrice === undefined || p.comparePrice > p.price, {
    message: "comparePrice must be greater than price",
    path: ["comparePrice"],
  });

export type CategoryId = z.infer<typeof categoryIdSchema>;
export type OccasionId = z.infer<typeof occasionIdSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Occasion = z.infer<typeof occasionSchema>;
export type Product = z.infer<typeof productSchema>;
export type ProductInput = z.infer<typeof productInputSchema>;
