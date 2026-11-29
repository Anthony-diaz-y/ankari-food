import { NotFoundException } from "@nestjs/common";
import { z } from "zod";

const uuidSchema = z.uuid();

/** A malformed id can never exist: answer 404 instead of letting PostgreSQL fail with a 500. */
export function assertUuid(id: string, what: string): string {
  if (!uuidSchema.safeParse(id).success) {
    throw new NotFoundException(`${what} not found`);
  }
  return id;
}
