# Despliegue: Vercel + Render + Neon (planes gratuitos)

Guía paso a paso para publicar Ankari Food sin costo:

- **Neon**: base de datos PostgreSQL.
- **Render**: API NestJS (Docker, servicio web gratuito).
- **Cloudinary**: fotos de los productos subidas desde `/admin`.
- **Vercel**: sitio Next.js, que también actúa de BFF (servidor intermedio) del panel.

```
Navegador ──> Vercel (Next.js: sitio público + BFF del panel /admin)
                 │
                 └─ NEXT_PUBLIC_API_URL / ANKARI_API_URL ──> Render (API) ──SSL──> Neon (PostgreSQL)

Navegador ──(subida firmada)──> Cloudinary
```

El orden importa: Neon primero (necesitás su cadena de conexión), luego
Render (necesitás su URL), Cloudinary, después Vercel (necesitás su URL para
CORS) y, al final, un redeploy de Render.

> Nunca pegues secretos en el repositorio, en issues ni en el chat. Se cargan
> solo en los paneles de Render y Vercel.

## 1. Neon (base de datos)

1. Entrá a <https://neon.com> y creá un **proyecto** (PostgreSQL 16 o superior).
2. **Región**: la más cercana a Render. El blueprint usa la región `oregon`,
   así que elegí AWS `US West 2 (Oregon)`. Si cambiás la región en
   `render.yaml`, cambiá la de Neon también.
3. En **Connect** copiá la cadena de conexión **directa** (desactivá
   **Connection pooling**). Se ve así:

   ```
   postgresql://<user>:<password>@ep-xxxx.us-west-2.aws.neon.tech/<db>?sslmode=require
   ```

   Por qué directa: el contenedor corre las migraciones (DDL en una sola
   transacción) y la API con la misma `ANKARI_DATABASE_URL`; el endpoint directo
   evita sorpresas con el pooler.

4. Mantené `?sslmode=require`. Los certificados de Neon los firma una CA pública
   y la API verifica el certificado cuando `ANKARI_DATABASE_SSL=true`. No uses
   `sslmode=no-verify`.
5. Neon suspende el cómputo tras unos 5 minutos sin uso; la primera consulta
   posterior tarda un par de segundos.

## 2. Render (API)

### Blueprint (recomendado)

1. Subí el repositorio a GitHub.
2. En Render: **New > Blueprint**, elegí el repositorio y la rama. Render lee
   `render.yaml` y crea el servicio web `ankari-api` (build Docker desde
   `docker/api.Dockerfile`, plan free, región `oregon`, health check
   `/api/health`, deploy automático en cada commit).
3. Render pide las variables marcadas `sync: false`; completalas con la tabla de
   abajo. `ANKARI_AUTH_SECRET` se genera solo.
4. **Apply**. El primer build tarda varios minutos.

### Servicio manual

**New > Web Service**, conectá el repositorio y configurá **Runtime** Docker,
**Dockerfile Path** `./docker/api.Dockerfile`, **Docker Build Context Directory**
`.`, **Instance Type** Free, **Health Check Path** `/api/health` y las variables
de la tabla.

### Variables (servicio `ankari-api`)

| Variable                       | Obligatoria | Valor / ejemplo                                                                                                                              |
| ------------------------------ | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`                     | sí          | `production` (lo fija el blueprint)                                                                                                          |
| `ANKARI_DATABASE_URL`          | sí          | Cadena directa de Neon, `postgresql://user:pass@host/db?sslmode=require`                                                                     |
| `ANKARI_DATABASE_SSL`          | sí          | `true` (lo fija el blueprint)                                                                                                                |
| `ANKARI_CORS_ORIGINS`          | sí          | URL(s) de Vercel separadas por coma, ej. `https://ankari-food.vercel.app`                                                                    |
| `ANKARI_WHATSAPP_NUMBER`       | sí          | Solo dígitos con código de país, ej. `51940343901`                                                                                           |
| `ANKARI_ADMIN_EMAIL`           | sí          | Correo de la persona administradora                                                                                                          |
| `ANKARI_ADMIN_PASSWORD_HASH`   | sí          | Hash argon2id (paso 3); nunca la contraseña en claro                                                                                         |
| `ANKARI_AUTH_SECRET`           | sí          | Mínimo 32 caracteres aleatorios (lo genera el blueprint)                                                                                     |
| `ANKARI_BFF_SECRET`            | recomendado | Mínimo 32 caracteres; **igual** al de Vercel. Sin él, el límite de intentos de login cuenta todos los logins como una sola IP (la de Vercel) |
| `ANKARI_CLOUDINARY_CLOUD_NAME` | sí          | Cloud name de Cloudinary (las tres variables van juntas o ninguna)                                                                           |
| `ANKARI_CLOUDINARY_API_KEY`    | sí          | API key de Cloudinary                                                                                                                        |
| `ANKARI_CLOUDINARY_API_SECRET` | sí          | API secret de Cloudinary                                                                                                                     |
| `ANKARI_AUTH_TTL_HOURS`        | no          | Duración de la sesión en horas, 1 a 168 (por defecto `8`)                                                                                    |
| `ANKARI_LOGIN_RATE_LIMIT`      | no          | Intentos de login por IP por minuto (por defecto `5`)                                                                                        |
| `ANKARI_ORDERS_RATE_LIMIT`     | no          | Solicitudes de pedido por IP por minuto (por defecto `5`)                                                                                    |

Las variables de Cloudinary son opcionales para que la API arranque, pero sin
ellas el panel no puede subir fotos (solo pegar la URL de una imagen).
`PORT` lo fija Render y la API lo respeta. Generá un secreto con:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Usalo para `ANKARI_BFF_SECRET` (el mismo valor en Render y Vercel).

### Migraciones y datos iniciales

- **Migraciones**: el plan free no tiene `preDeployCommand`, así que la imagen
  corre `node apps/api/dist/cli/migrate.js` antes de arrancar la API en cada
  inicio (es idempotente). En los logs vas a ver `applied ...` o
  `database is up to date`. Las migraciones y el seed necesitan **solo**
  `ANKARI_DATABASE_URL` y `ANKARI_DATABASE_SSL`.
- **Seed (una sola vez)**: Render free no ofrece Shell, así que cargá el catálogo
  de ejemplo desde tu máquina, apuntando a Neon:

  ```bash
  pnpm install
  ANKARI_DATABASE_URL='<cadena directa de Neon>' ANKARI_DATABASE_SSL=true \
    pnpm --filter @ankari/api seed
  ```

  Es idempotente y nunca sobrescribe filas existentes. Después de la primera
  carga, los precios y fotos se editan desde `/admin` sin tocar código.

Verificá `https://<servicio>.onrender.com/api/health`: debe responder
`{"status":"ok","database":"ok"}`.

## 3. Hash de la contraseña de administración

La contraseña se lee por stdin (mínimo 12 caracteres), así no queda en el
historial del shell:

```bash
pnpm --filter @ankari/api hash-password
# escribí la contraseña, Enter y Ctrl+D; copiá la línea `$argon2id$...`
```

Pegá esa línea en `ANKARI_ADMIN_PASSWORD_HASH` en Render (tal cual, sin
comillas) junto con `ANKARI_ADMIN_EMAIL`. Si ya habías hecho el Apply, guardá y
Render redeploya.

## 4. Cloudinary (fotos)

1. Creá una cuenta gratuita en <https://cloudinary.com>.
2. En **Settings > API Keys** (o el Dashboard) copiá **Cloud name**, **API Key**
   y **API Secret**.
3. Cargalos en Render como `ANKARI_CLOUDINARY_CLOUD_NAME`,
   `ANKARI_CLOUDINARY_API_KEY` y `ANKARI_CLOUDINARY_API_SECRET`.

El navegador sube la foto directo a Cloudinary con una firma que emite la API;
el secreto nunca sale del servidor. Las fotos quedan en la carpeta
`ankari/products`.

## 5. Vercel (sitio y BFF)

1. En Vercel: **Add New > Project** e importá el repositorio.
2. **Root Directory**: `apps/web`. Dejá activado **Include source files outside
   of the Root Directory** (por defecto): el build necesita `packages/contracts`.
3. Framework Preset: Next.js. `apps/web/vercel.json` ya fija el install
   (`pnpm install --frozen-lockfile` desde la raíz del monorepo) y el build
   (compila `@ankari/contracts` y luego el web). No sobrescribas esos comandos
   en el dashboard.
4. Variables de entorno (Production y, si querés, Preview):

   | Variable               | Obligatoria | Valor / ejemplo                                                            |
   | ---------------------- | ----------- | -------------------------------------------------------------------------- |
   | `NEXT_PUBLIC_API_URL`  | sí          | `https://<servicio>.onrender.com/api` (con `/api`, sin barra final)        |
   | `ANKARI_API_URL`       | sí          | Igual que la anterior; **solo servidor**, la usa el panel `/admin`         |
   | `NEXT_PUBLIC_SITE_URL` | sí          | URL pública del sitio, ej. `https://ankari-food.vercel.app` (SEO, sitemap) |
   | `ANKARI_BFF_SECRET`    | recomendado | **El mismo valor** que en Render (mínimo 32 caracteres), solo servidor     |

   `NEXT_PUBLIC_*` se incrusta en el build: si la cambiás, hacé redeploy.

5. **Deploy**. Copiá la URL final, ej. `https://ankari-food.vercel.app`.

El build **funciona sin la API**: si `NEXT_PUBLIC_API_URL` falta o la API no
responde, el sitio usa el catálogo de respaldo (`lib/fallback-catalog.ts`). Por
eso podés desplegar Vercel antes de que Render esté listo y hacer redeploy
después.

## 6. Conectar ambos lados

1. En Render, poné `ANKARI_CORS_ORIGINS` con la URL exacta de Vercel (esquema +
   host, sin ruta ni barra final). Si usás dominio propio o de preview, agregá
   todos separados por comas.
2. Guardá: Render redeploya. Esperá el health check.
3. Si cargaste `NEXT_PUBLIC_API_URL` en Vercel después del primer deploy, hacé
   **Redeploy** para que el sitio tome los datos de la API.

## 7. Lista de verificación (smoke)

- [ ] `https://<servicio>.onrender.com/api/health` responde `ok` (database `ok`).
- [ ] `https://<servicio>.onrender.com/api/products` lista el catálogo.
- [ ] El sitio de Vercel muestra el catálogo de la API (no el de respaldo):
      editá un precio en `/admin` y confirmá el cambio en el sitio.
- [ ] En la ficha de un producto, enviar una solicitud de pedido guarda el
      pedido y abre WhatsApp con el mensaje precargado.
- [ ] `/admin/login` acepta `ANKARI_ADMIN_EMAIL` y la contraseña original; con
      una contraseña incorrecta responde "Credenciales inválidas".
- [ ] Crear un producto desde `/admin`.
- [ ] Subir una imagen al producto (Cloudinary) y verla en la tarjeta.
- [ ] La página pública se actualiza al guardar (el catálogo se revalida al
      instante tras cada cambio del panel).
- [ ] El pedido de prueba aparece en la lista de pedidos de `/admin`; cambiá su
      estado.

## 8. Límites de los planes gratuitos

- **Render, arranque en frío**: el servicio duerme tras 15 minutos sin tráfico y
  tarda cerca de **1 minuto** en despertar. La primera visita o el primer login
  puede fallar o demorar; reintentá. Mientras tanto el sitio público puede
  mostrar el catálogo de respaldo.
- **Render, disco efímero**: se borra en cada reinicio. La API no guarda
  archivos; todo vive en Neon y las fotos en Cloudinary.
- **Render, memoria**: 512 MB de RAM.
- **Neon, autosuspensión**: tras unos 5 minutos sin uso la base se duerme y la
  primera consulta tarda un par de segundos.
- **Cloudinary free**: tiene cuotas mensuales de almacenamiento y transferencia;
  alcanzan de sobra para un catálogo pequeño.

## 9. Rotar secretos

- **`ANKARI_AUTH_SECRET`**: cambiá el valor en Render y guardá (redeploy).
  Cierra la sesión de todas las personas administradoras; vuelven a entrar con
  la misma contraseña.
- **Contraseña de administración**: generá un hash nuevo (paso 3), reemplazá
  `ANKARI_ADMIN_PASSWORD_HASH` en Render y guardá. Las sesiones existentes
  siguen vigentes hasta que vencen (`ANKARI_AUTH_TTL_HOURS`); para cortarlas ya,
  rotá también `ANKARI_AUTH_SECRET`. Cambiar `ANKARI_ADMIN_EMAIL` también las
  revoca.
- **`ANKARI_BFF_SECRET`**: cambiá el valor en **Render y Vercel** y redeployá
  ambos; si difieren, el límite de login deja de confiar en la IP del cliente
  (se usa la IP de Vercel, compartida por todos).
- **Cloudinary**: regenerá el API Secret en Cloudinary y actualizá
  `ANKARI_CLOUDINARY_API_SECRET` en Render.

## 10. Actualizaciones

Un push a la rama desplegada reconstruye la API en Render (aplica migraciones
nuevas al iniciar) y el sitio en Vercel. Ambos despliegan solos desde la
integración con Git.

## Problemas frecuentes

| Síntoma                                                             | Causa y solución                                                                                                                         |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Error de CORS en la consola del navegador                           | `ANKARI_CORS_ORIGINS` no contiene el origen exacto de Vercel. Corregilo en Render y redeployá.                                           |
| El sitio muestra el catálogo de respaldo                            | Falta `NEXT_PUBLIC_API_URL` en el build, o la API estaba dormida. Cargala (con `/api`) y redeployá Vercel.                               |
| `invalid configuration: ...` en los logs de Render                  | Falta una variable obligatoria o es inválida (secreto de menos de 32 caracteres, hash incompleto, correo inválido, Cloudinary a medias). |
| `SSL/TLS required`, `no pg_hba.conf entry`                          | `ANKARI_DATABASE_SSL` no es `true` o la URL no tiene `?sslmode=require`.                                                                 |
| Error de certificado al conectar a Neon                             | Copiá de nuevo la cadena de Neon con `sslmode=require`; no desactives la verificación.                                                   |
| El login devuelve 429                                               | Demasiados intentos en un minuto (`ANKARI_LOGIN_RATE_LIMIT`). Esperá un minuto.                                                          |
| El login devuelve 401                                               | Correo o contraseña incorrectos, o el hash en Render no corresponde a la contraseña.                                                     |
| Subir una imagen devuelve 503                                       | Cloudinary no está configurado en Render (las tres variables).                                                                           |
| El build de Vercel falla con `Cannot find module @ankari/contracts` | Root Directory debe ser `apps/web` con archivos fuera de él incluidos, y `vercel.json` no debe sobrescribirse en el dashboard.           |
