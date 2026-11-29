# @ankari/api

REST API of Ankari Food (NestJS 12, TypeORM, PostgreSQL). Serves the catalog and stores order requests ("por encargo": no cart, no online payment; the customer finishes the order on WhatsApp). Request and response shapes come from `@ankari/contracts`.

## Environment

Set these variables in the environment or in a local `.env` file (never commit it).

| Variable                   | Default                 | Purpose                                            |
| -------------------------- | ----------------------- | -------------------------------------------------- |
| `ANKARI_DATABASE_URL`      | required                | PostgreSQL connection URL                          |
| `ANKARI_DATABASE_SSL`      | `false`                 | `true` for Neon and other managed databases        |
| `ANKARI_CORS_ORIGINS`      | `http://localhost:3000` | Comma-separated allowed origins                    |
| `ANKARI_WHATSAPP_NUMBER`   | `51940343901`           | Shop number used in the `wa.me` link (digits only) |
| `ANKARI_ORDERS_RATE_LIMIT` | `5`                     | `POST /api/orders` per IP per minute               |
| `PORT`                     | `3001`                  | HTTP port                                          |

## Scripts

Run from the repository root with `pnpm --filter @ankari/api <script>`.

- `dev` / `build` / `start`: run with watch, compile, run the compiled build.
- `migration:run`: apply pending migrations.
- `seed`: insert the placeholder catalog (idempotent; existing rows are never overwritten).
- `test`: unit tests plus the always-on throttling test; the PostgreSQL suite is skipped.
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
