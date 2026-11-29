import { hashPassword } from "../common/auth/password";

const MIN_LENGTH = 12;

/** Hashes a password read from stdin (one trailing newline is dropped). */
export async function hashFromInput(input: string): Promise<string> {
  const password = input.replace(/\r?\n$/, "");
  if (password.length < MIN_LENGTH) {
    throw new Error(`the password must have at least ${MIN_LENGTH} characters`);
  }
  return hashPassword(password);
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk as Uint8Array));
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function main(): Promise<void> {
  if (process.stdin.isTTY) {
    console.error("Type the password and press Enter (Ctrl+D to finish):");
  }
  console.log(await hashFromInput(await readStdin()));
}

// Only run as a CLI, so tests can import hashFromInput.
if (require.main === module) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "unexpected error");
    process.exitCode = 1;
  });
}
