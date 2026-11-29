# @ankari/api

REST API of Ankari Food (NestJS 12, TypeORM, PostgreSQL). Serves the catalog, stores order requests ("por encargo": no cart, no online payment; the customer finishes the order on WhatsApp) and exposes the admin API used by the admin panel. Request and response shapes come from `@ankari/contracts`.

## Environment

Set these variables in the environment or in a local `.env` file (never commit it).

| Variable                   | Default                 | Purpose                                                                         |
| -------------------------- | ----------------------- | ------------------------------------------------------------------------------- |
| `ANKARI_DATABASE_URL`      | required                | PostgreSQL connection URL                                                       |
| `ANKARI_DATABASE_SSL`      | `false`                 | `true` for Neon and other managed databases; TLS certificates are then verified |
| `ANKARI_CORS_ORIGINS`      | `http://localhost:3000` | Comma-separated allowed origins                                                 |
| `ANKARI_WHATSAPP_NUMBER`   | `51940343901`           | Shop number used in the `wa.me` link (digits only)                              |
| `ANKARI_ORDERS_RATE_LIMIT` | `5`                     | `POST /api/orders` per IP per minute                                            |
| `PORT`                     | `3001`                  | HTTP port                                                                       |

The migration and seed CLIs need **only** `ANKARI_DATABASE_URL` and `ANKARI_DATABASE_SSL`. The admin and upload variables below are required by the API itself, not by the CLIs.

When `ANKARI_DATABASE_SSL=true` the connection uses TLS **with certificate verification** (Neon certificates come from a public CA).

Admin and uploads:

| Variable                       | Default  | Purpose                                                                                                                                                                                                                                                                                                |
| ------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ANKARI_ADMIN_EMAIL`           | required | The single admin's e-mail (compared case-insensitively)                                                                                                                                                                                                                                                |
| `ANKARI_ADMIN_PASSWORD_HASH`   | required | argon2id hash of the admin password (see below); never the plain password                                                                                                                                                                                                                              |
| `ANKARI_AUTH_SECRET`           | required | At least 32 random characters; signs session tokens. Changing it logs everyone out                                                                                                                                                                                                                     |
| `ANKARI_AUTH_TTL_HOURS`        | `8`      | Session length, 1 to 168                                                                                                                                                                                                                                                                               |
| `ANKARI_LOGIN_RATE_LIMIT`      | `5`      | `POST /api/admin/auth/login` per IP per minute                                                                                                                                                                                                                                                         |
| `ANKARI_BFF_SECRET`            | unset    | Optional, at least 32 characters. Shared with the web (BFF). When set, the login throttle trusts `x-ankari-client-ip` only together with a matching `x-ankari-bff-key` header; otherwise it keys on the socket IP (behind the BFF that is the Vercel egress IP, so one client could lock everyone out) |
| `ANKARI_CLOUDINARY_CLOUD_NAME` | unset    | Cloudinary cloud name                                                                                                                                                                                                                                                                                  |
| `ANKARI_CLOUDINARY_API_KEY`    | unset    | Cloudinary API key                                                                                                                                                                                                                                                                                     |
| `ANKARI_CLOUDINARY_API_SECRET` | unset    | Cloudinary API secret. The three Cloudinary variables are all-or-none; startup fails otherwise                                                                                                                                                                                                         |

Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`.

### Creating the admin password hash

The password is read from stdin (at least 12 characters), so it never appears in the command line or shell history arguments:

```bash
pnpm --filter @ankari/api hash-password
# type the password, press Enter, then Ctrl+D; copy the printed `$argon2id$...` line
```

Put the line in `ANKARI_ADMIN_PASSWORD_HASH`. In a `.env` file wrap it in single quotes; in a hosting dashboard paste it as is. To change the password, generate a new hash and replace the variable.

## Scripts

Run from the repository root with `pnpm --filter @ankari/api <script>`.

- `dev` / `build` / `start`: run with watch, compile, run the compiled build.
- `migration:run`: apply pending migrations.
- `seed`: insert the placeholder catalog (idempotent; existing rows are never overwritten).
- `hash-password`: print the argon2id hash of a password read from stdin.
- `test`: unit tests plus the always-on throttling and admin HTTP tests (no database); the PostgreSQL suites are skipped.
- `test:db`: full suite against a real PostgreSQL. Needs `ANKARI_TEST_DATABASE_URL` pointing to a database whose name ends in `_test`; its schema is dropped and recreated.
- `typecheck`, `lint`.

## Endpoints (prefix `/api`)

| Method | Path              | Notes                                                                            |
| ------ | ----------------- | -------------------------------------------------------------------------------- |
| GET    | `/health`         | `{ "status": "ok", "database": "ok" }`; 503 if the database is unreachable       |
| GET    | `/categories`     | Ordered as in the catalog                                                        |
| GET    | `/occasions`      | Ordered as in the catalog                                                        |
| GET    | `/products`       | Active products only; optional `?category=comidas\|postres\|arreglos` (else 400) |
| GET    | `/products/:slug` | 404 if missing or inactive                                                       |
| POST   | `/orders`         | Creates a `pending` request; 201 `{ id, whatsappUrl }`; throttled (429)          |

`POST /orders` validates with `orderRequestInputSchema` (phone normalized to `51XXXXXXXXX`). Every rejection is **400** with `{ "detail": "Validation failed", "errors": { "<field>": ["message"] } }`: invalid fields, an unknown or inactive `productSlug` (error under `productSlug`) and a `desiredDate` earlier than today in America/Lima (error under `desiredDate`). Other errors use `{ "detail": "..." }`.

## Admin API

Everything under `/api/admin` except `POST /api/admin/auth/login` needs `Authorization: Bearer <token>`; otherwise the answer is **401** `{ "detail": "No autorizado" }` (the same for a missing, malformed, tampered, expired or wrong-secret token). There are no cookies: the admin panel calls the API from its server (a BFF) and keeps the token in its own httpOnly cookie, so CORS stays closed to browsers for these routes.

The token is `<base64url payload>.<base64url HMAC-SHA256>` with the claims `{ sub: "admin", email, iat, exp }`, signed with `ANKARI_AUTH_SECRET`. It is stateless: there is no server-side logout, it simply expires (`ANKARI_AUTH_TTL_HOURS`). Changing `ANKARI_ADMIN_EMAIL` or `ANKARI_AUTH_SECRET` revokes every session.

| Method | Path                           | Notes                                                                                                                     |
| ------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/admin/auth/login`            | `{ email, password }` → 200 `{ token, expiresAt, email }`; 401 `Credenciales inválidas` for any mismatch; throttled (429) |
| GET    | `/admin/auth/me`               | `{ email, expiresAt }` of the current session                                                                             |
| GET    | `/admin/products`              | Every product, inactive ones included (`isActive`, `createdAt`, `updatedAt`)                                              |
| GET    | `/admin/products/:id`          | 404 if unknown                                                                                                            |
| POST   | `/admin/products`              | `productInputSchema` → 201; duplicate slug → 409                                                                          |
| PUT    | `/admin/products/:id`          | Full replace (omitted optional fields are cleared); 404 / 409 / 400                                                       |
| DELETE | `/admin/products/:id`          | Deactivates (`is_active = false`), 204, idempotent. Never hard-deletes: order requests reference products                 |
| POST   | `/admin/products/:id/activate` | 200 with the product                                                                                                      |
| GET    | `/admin/categories`            | Categories                                                                                                                |
| PATCH  | `/admin/categories/:id`        | `name`, `description`, `image` (at least one); unknown id → 404                                                           |
| GET    | `/admin/orders`                | `?page=1&pageSize=20&status=pending` (pageSize ≤ 100) → `{ items, total, page, pageSize }`, newest first                  |
| PATCH  | `/admin/orders/:id`            | `{ status }` → 200 with the order request; 404 if unknown                                                                 |
| POST   | `/admin/uploads/signature`     | 200 `{ uploadUrl, apiKey, timestamp, signature, folder }` for a signed direct upload to Cloudinary; 503 if not configured |

Validation errors use the same **400** shape as `POST /orders`. Malformed ids answer 404. Public endpoints never show inactive products.

Login always runs an argon2 verification (against a fixed dummy hash when the e-mail does not match), so the response time does not reveal whether the e-mail exists.

### Image uploads

`POST /admin/uploads/signature` signs `folder=ankari/products` and the current timestamp with the Cloudinary API secret (SHA-1, Cloudinary's documented algorithm). The browser then posts the file, `api_key`, `timestamp`, `signature` and `folder` directly to `uploadUrl`; the secret never leaves the API. The resulting `secure_url` is what goes into a product's `images`.
