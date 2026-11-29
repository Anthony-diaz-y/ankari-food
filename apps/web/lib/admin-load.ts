import { AdminApiError, describeAdminError } from "./admin-errors";

export type Loaded<T> = { ok: true; data: T } | { ok: false; message: string };

/** Runs an API read; typed API failures become a message, anything else (redirects) rethrows. */
export async function attempt<T>(fn: () => Promise<T>): Promise<Loaded<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (error) {
    if (error instanceof AdminApiError) {
      return { ok: false, message: describeAdminError(error) };
    }
    throw error;
  }
}
