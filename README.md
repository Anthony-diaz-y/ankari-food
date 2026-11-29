# Ankari Food

[![CI](https://github.com/<owner>/ankari-food/actions/workflows/ci.yml/badge.svg)](https://github.com/<owner>/ankari-food/actions/workflows/ci.yml)

Ankari Food es un emprendimiento de **cocina y repostería artesanal por encargo en Lima**. Este repositorio es su sitio web: un catálogo público para explorar el menú y un panel de administración para mantenerlo. Los pedidos son "por encargo" y se cierran por **WhatsApp**: no hay carrito ni pago en línea.

> Contenido de ejemplo: los **precios y las fotos actuales son placeholders** (las imágenes son de Unsplash) hasta que lleguen los reales. Todo se reemplaza desde el panel `/admin` (productos, categorías, precios, fotos) sin tocar código; el contacto (WhatsApp, correo, horario) vive en `apps/web/lib/site.ts` y `ANKARI_WHATSAPP_NUMBER`.

## Capturas

<!-- Reemplazar por capturas reales cuando el sitio esté publicado. -->

| Portada               | Catálogo              | Panel admin           |
| --------------------- | --------------------- | --------------------- |
| _(captura pendiente)_ | _(captura pendiente)_ | _(captura pendiente)_ |

## Funcionalidades

- **Catálogo público** con búsqueda (sin distinguir mayúsculas ni acentos), filtros por categoría (comidas, postres, arreglos) y ocasión, orden y carrusel de fotos por producto.
- **Solicitud de pedido** desde la ficha del producto: se guarda en la base y se abre WhatsApp con el mensaje precargado.
- **Panel de administración** (`/admin`) con login: crear, editar y desactivar productos, subir fotos a Cloudinary, editar categorías y ver las solicitudes de pedido con su estado.
- SEO: metadatos por producto, `sitemap.xml`, `robots.txt`, locale `es_PE`.
- El sitio sigue funcionando con un catálogo de respaldo si la API no responde.

## Arquitectura

```mermaid
flowchart LR
  U[Navegador] --> V["Vercel<br/>Next.js (sitio + BFF del panel)"]
  V -->|HTTPS| R["Render<br/>API NestJS"]
  R -->|TLS| N[("Neon<br/>PostgreSQL")]
  U -. subida firmada de fotos .-> C[Cloudinary]
  R -. firma de subida .-> C
  U -. pedido .-> W[WhatsApp]
```

El panel `/admin` no expone el token de la API al navegador: el servidor de Next.js (BFF) lo guarda en una cookie `httpOnly` y llama a la API con él.

## Estructura del monorepo

```
apps/web/            Next.js 16 (App Router): sitio público y panel /admin
apps/api/            API NestJS 12 + TypeORM: catálogo, pedidos, admin, migraciones
packages/contracts/  Esquemas Zod compartidos (modelo de producto, pedido)
docker/              Imagen Docker de la API (usada por Render)
render.yaml          Blueprint de Render (API)
apps/web/vercel.json Ajustes de build de Vercel (web)
DEPLOYMENT.md        Guía de despliegue Vercel + Render + Neon
.github/workflows/   CI
```

## Stack

| Capa          | Tecnología                                                    |
| ------------- | ------------------------------------------------------------- |
| Web           | Next.js 16, React 19, Tailwind CSS 4                          |
| API           | NestJS 12, TypeORM, PostgreSQL 16, helmet, throttler          |
| Contratos     | Zod (`@ankari/contracts`)                                     |
| Autenticación | Admin único por variables de entorno, argon2id, token firmado |
| Imágenes      | Cloudinary (subida firmada desde el navegador)                |
| Tests         | Vitest, supertest                                             |
| Despliegue    | Vercel (web), Render (API, Docker), Neon (base de datos)      |
| Herramientas  | pnpm workspaces, ESLint, Prettier, GitHub Actions             |

## Desarrollo local

Requisitos: Node.js 24, pnpm 12.9.1 y Docker (solo para PostgreSQL local).

```bash
pnpm install

# PostgreSQL local
docker run -d --name ankari-postgres -p 5432:5432 \
  -e POSTGRES_USER=ankari -e POSTGRES_PASSWORD=ankari -e POSTGRES_DB=ankari \
  postgres:16-alpine

# Compilar contratos (el web y la API consumen el dist)
pnpm --filter @ankari/contracts build

# Esquema y catálogo de ejemplo (necesitan solo las variables de base de datos)
pnpm --filter @ankari/api migration:run
pnpm --filter @ankari/api seed

# Hash de la contraseña de administración (se lee por stdin; copiá la línea $argon2id$...)
pnpm --filter @ankari/api hash-password

pnpm dev   # API en :3001 y web en :3000
```

Las variables se definen en el entorno o en archivos locales que **no se versionan** (`apps/api/.env`, `apps/web/.env.local`). En PowerShell o bash podés exportarlas antes de `pnpm dev`.

### Variables de la API (`apps/api/.env`)

| Variable                       | Obligatoria | Ejemplo / valor por defecto                        |
| ------------------------------ | ----------- | -------------------------------------------------- |
| `ANKARI_DATABASE_URL`          | sí          | `postgresql://ankari:ankari@localhost:5432/ankari` |
| `ANKARI_DATABASE_SSL`          | no          | `false` (`true` en Neon)                           |
| `ANKARI_ADMIN_EMAIL`           | sí          | `admin@example.com`                                |
| `ANKARI_ADMIN_PASSWORD_HASH`   | sí          | Salida de `hash-password`                          |
| `ANKARI_AUTH_SECRET`           | sí          | Mínimo 32 caracteres aleatorios                    |
| `ANKARI_CORS_ORIGINS`          | no          | `http://localhost:3000`                            |
| `ANKARI_WHATSAPP_NUMBER`       | no          | `51940343901`                                      |
| `ANKARI_BFF_SECRET`            | no          | Mínimo 32 caracteres; igual al del web             |
| `ANKARI_ORDERS_RATE_LIMIT`     | no          | `5` pedidos por IP por minuto                      |
| `ANKARI_LOGIN_RATE_LIMIT`      | no          | `5` intentos de login por IP por minuto            |
| `ANKARI_AUTH_TTL_HOURS`        | no          | `8`                                                |
| `ANKARI_CLOUDINARY_CLOUD_NAME` | no          | Las tres de Cloudinary van juntas o ninguna        |
| `ANKARI_CLOUDINARY_API_KEY`    | no          |                                                    |
| `ANKARI_CLOUDINARY_API_SECRET` | no          |                                                    |
| `PORT`                         | no          | `3001`                                             |

Detalle completo en [`apps/api/README.md`](apps/api/README.md).

### Variables del web (`apps/web/.env.local`)

| Variable               | Obligatoria | Ejemplo / valor por defecto                                           |
| ---------------------- | ----------- | --------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`  | no          | `http://localhost:3001/api` (sin ella se usa el catálogo de respaldo) |
| `ANKARI_API_URL`       | no          | `http://localhost:3001/api` (solo servidor; la usa el panel)          |
| `NEXT_PUBLIC_SITE_URL` | no          | `http://localhost:3000`                                               |
| `ANKARI_BFF_SECRET`    | no          | Solo servidor; mismo valor que en la API                              |

Detalle en [`apps/web/README.md`](apps/web/README.md).

## Tests

```bash
pnpm build
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test                          # unitarios (sin base de datos)
pnpm --filter @ankari/api test:db  # suites contra PostgreSQL real
```

`pnpm test` no necesita base de datos: las suites que la usan se omiten. `test:db` activa `ANKARI_DB_TESTS=1` y requiere `ANKARI_TEST_DATABASE_URL` apuntando a una base cuyo nombre termine en `_test` (se **borra y recrea su esquema**), por ejemplo `postgresql://ankari:ankari@localhost:5432/ankari_test`. El CI corre todo contra un PostgreSQL de servicio y además construye la imagen Docker de la API.

## Despliegue

Vercel + Render + Neon, todo en planes gratuitos: sigue [`DEPLOYMENT.md`](DEPLOYMENT.md).

## Licencia

All rights reserved. Este repositorio no incluye una licencia de uso: el código y el contenido son propiedad de sus autores.
