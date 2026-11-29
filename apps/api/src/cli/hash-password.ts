import { createInterface } from "node:readline";
import { Writable } from "node:stream";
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

/** Reads one line from the terminal without echoing it; Enter finishes. */
function readHiddenLine(prompt: string): Promise<string> {
  process.stderr.write(prompt);
  const muted = new Writable({ write: (_chunk, _encoding, done) => done() });
  const rl = createInterface({
    input: process.stdin,
    output: muted,
    terminal: true,
  });
  return new Promise((resolve) => {
    rl.question("", (answer) => {
      rl.close();
      process.stderr.write("\n");
      resolve(answer);
    });
  });
}

async function main(): Promise<void> {
  const input = process.stdin.isTTY
    ? await readHiddenLine("Password (hidden, Enter to finish): ")
    : await readStdin();
  console.log(await hashFromInput(input));
}

// Only run as a CLI, so tests can import hashFromInput.
if (require.main === module) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "unexpected error");
    process.exitCode = 1;
  });
}
