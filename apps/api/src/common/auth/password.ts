import { argon2id, hash, verify } from "argon2";

/**
 * Valid argon2id hash (library defaults, same cost as `pnpm hash-password`) of a random
 * value nobody knows. Verified against when the e-mail does not match, so a wrong
 * e-mail costs the same time as a wrong password.
 */
export const DUMMY_PASSWORD_HASH =
  "$argon2id$v=19$m=65536,t=3,p=4$GB809zWoYj08aMqInhte2A$KhY7mdWhMBnU3J8xielc7aUDZFKgaeBAdhKznIJ5k2Q";

export function hashPassword(password: string): Promise<string> {
  return hash(password, { type: argon2id });
}

/** Never throws: a malformed stored hash simply does not verify. */
export async function verifyPassword(
  storedHash: string,
  password: string,
): Promise<boolean> {
  try {
    return await verify(storedHash, password);
  } catch {
    return false;
  }
}

export const PASSWORD_VERIFIER = Symbol("PASSWORD_VERIFIER");
export type PasswordVerifier = typeof verifyPassword;
