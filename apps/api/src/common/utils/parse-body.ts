import { BadRequestException } from "@nestjs/common";
import type { z } from "zod";

/** Field name -> messages, as returned in the `errors` key of a 400 response. */
export type FieldErrors = Record<string, string[]>;

export function validationError(errors: FieldErrors): BadRequestException {
  return new BadRequestException({ detail: "Validation failed", errors });
}

/** Parses with a Zod schema; throws a 400 carrying per-field errors. */
export function parseWith<S extends z.ZodType>(
  schema: S,
  value: unknown,
): z.output<S> {
  const result = schema.safeParse(value);
  if (result.success) {
    return result.data;
  }
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_";
    (errors[key] ??= []).push(issue.message);
  }
  throw validationError(errors);
}
