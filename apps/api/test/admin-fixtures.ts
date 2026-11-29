/** Fixed admin credentials for tests. The hash is argon2id of TEST_ADMIN_PASSWORD (no real secret). */
export const TEST_ADMIN_EMAIL = "admin@ankari.test";
export const TEST_ADMIN_PASSWORD = "ankari-test-password";
export const TEST_ADMIN_PASSWORD_HASH =
  "$argon2id$v=19$m=65536,t=3,p=4$1i6fgOnWrCp0Qea+fOXDBQ$/tPmyFrPYZQK0Ota4H0sUJ3ApBsmM3YcxSFzqSU/yM4";
export const TEST_AUTH_SECRET = "test-auth-secret-at-least-32-characters-long";
