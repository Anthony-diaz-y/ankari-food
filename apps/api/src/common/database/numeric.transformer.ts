import type { ValueTransformer } from "typeorm";

/** PostgreSQL returns numeric as string; the API exposes plain numbers. */
export const numericTransformer: ValueTransformer = {
  to: (value: number | null | undefined) => value,
  from: (value: string | null) => (value === null ? null : Number(value)),
};
