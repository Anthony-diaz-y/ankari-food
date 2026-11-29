# Ankari Food — Frontend

Sitio web de Ankari Food: cocina y repostería artesanal por encargo. La portada
funciona como invitación al menú y el catálogo completo vive en `/menu`, con
búsqueda, filtros por categoría y carrusel de imágenes por producto. También
incluye historia, proceso de pedido, testimonios y contacto por WhatsApp.

Construido con Next.js 16 (App Router), React 19 y Tailwind CSS 4. Las
animaciones de entrada y los deslizados usan CSS e IntersectionObserver, sin
librerías adicionales, y respetan `prefers-reduced-motion`.

## Desarrollo

Desde la raíz del monorepo:

```bash
pnpm install
pnpm --filter @ankari/contracts build   # una vez; el web consume el dist
pnpm --filter @ankari/web dev
```

Abre [http://localhost:3000](http://localhost:3000).

### Con la API

El catálogo y el formulario de pedido hablan con `apps/api`. Levanta la API
(puerto 3001 por defecto) y define las variables de entorno del web (copia
`.env.example` a `.env.local`):

- `NEXT_PUBLIC_API_URL` — URL base de la API con prefijo, p. ej.
  `http://localhost:3001/api`.
- `NEXT_PUBLIC_SITE_URL` — URL pública del sitio (metadatos, `sitemap.xml`,
  `robots.txt`).

### Sin la API (fallback)

Si `NEXT_PUBLIC_API_URL` no está definida, la API no responde o devuelve datos
inválidos, el sitio usa el catálogo incluido en `lib/fallback-catalog.ts` y
registra una advertencia en el servidor; `next build` nunca falla por la API.
En ese modo el formulario de pedido no puede enviarse y ofrece el enlace directo
a WhatsApp. Las lecturas del catálogo se cachean (`"use cache"`, etiqueta
`catalog`): horas con datos de la API y minutos cuando se usó el fallback.

## Verificación

```bash
pnpm --filter @ankari/web typecheck
pnpm --filter @ankari/web lint
pnpm --filter @ankari/web test
pnpm --filter @ankari/web build
```

## Dónde editar

- `lib/site.ts` — WhatsApp, correo, Instagram, horario, zona de entrega y navegación.
- El catálogo (categorías, productos, precios, unidades y galerías de imágenes)
  vive en la API y se administra allí. Cada producto acepta varias fotos en
  `images`; el carrusel aparece automáticamente cuando hay más de una.
- `lib/fallback-catalog.ts` — catálogo de respaldo, usado solo si la API no está
  disponible.
- `lib/api.ts` / `lib/data.ts` — lectores tipados (validados con
  `@ankari/contracts`) y su versión cacheada.
- `lib/menu-filters.ts` — lógica pura de filtros, orden y búsqueda (con tests).
- `public/images/` — fotografías del catálogo de respaldo.
- `app/globals.css` — tokens de color, tipografía, animaciones y estilos base.
- `app/menu/page.tsx` — página del catálogo completo.
- `components/menu-invitation.tsx` — bloque de invitación al menú en la portada.
- `components/menu-explorer.tsx` — buscador, filtros, rail de categorías y grid.
- `components/product-carousel.tsx` — carrusel con flechas, puntos y swipe.
- `components/reveal.tsx` — animaciones de entrada al hacer scroll.

## Notas

- El WhatsApp configurado es `+51 940 343 901`; los botones de pedido abren la
  conversación con un mensaje precargado.
- El correo y el Instagram (visibles en el pie) son placeholders editables en
  `lib/site.ts`.
- La ubicación, el horario y el tiempo de anticipación también son supuestos
  editables.
- Las fotos actuales son de Unsplash y sirven como referencia visual. Las
  imágenes secundarias de los carruseles son apoyos de la misma categoría;
  conviene reemplazarlas por fotos reales de cada producto.
- El buscador ignora mayúsculas y acentos, y busca en nombre, descripción y
  categoría.
- Las tarjetas de la portada enlazan a `/menu#comidas`, `/menu#postres` o
  `/menu#arreglos`; la página abre el explorador con esa categoría activa.
- Si el catálogo crece, agrega categorías y productos en la API: la navegación,
  los contadores, la búsqueda y los filtros se actualizan solos.
- El pedido es "por encargo": el formulario de la ficha del producto envía la
  solicitud a la API y luego abre WhatsApp con el mensaje; no hay carrito ni pago.
