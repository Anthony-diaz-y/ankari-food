# Ankari Food — Frontend

Sitio web de Ankari Food: cocina y repostería artesanal por encargo. La portada
funciona como invitación al menú y el catálogo completo vive en `/menu`, con
búsqueda, filtros por categoría y carrusel de imágenes por producto. También
incluye historia, proceso de pedido, testimonios y contacto por WhatsApp.

Construido con Next.js 16 (App Router), React 19 y Tailwind CSS 4. Las
animaciones de entrada y los deslizados usan CSS e IntersectionObserver, sin
librerías adicionales, y respetan `prefers-reduced-motion`.

## Desarrollo

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Verificación

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Dónde editar

- `lib/site.ts` — WhatsApp, correo, Instagram, horario, zona de entrega y navegación.
- `lib/catalog.ts` — categorías, productos, precios, unidades y galerías de
  imágenes. Cada producto acepta varias fotos en `images`; el carrusel aparece
  automáticamente cuando hay más de una.
- `public/images/` — fotografías. Reemplaza los archivos conservando el nombre o
  actualiza las rutas en `lib/catalog.ts`.
- `app/globals.css` — tokens de color, tipografía, animaciones y estilos base.
- `app/menu/page.tsx` — página del catálogo completo.
- `components/menu-invitation.tsx` — bloque de invitación al menú en la portada.
- `components/menu-explorer.tsx` — buscador, filtros, rail de categorías y grid.
- `components/product-carousel.tsx` — carrusel con flechas, puntos y swipe.
- `components/reveal.tsx` — animaciones de entrada al hacer scroll.

## Notas

- El WhatsApp configurado es `+51 940 343 901`; los botones de pedido abren la
  conversación con un mensaje precargado.
- El correo y el Instagram son placeholders editables en `lib/site.ts`.
- La ubicación, el horario y el tiempo de anticipación también son supuestos
  editables.
- Las fotos actuales son de Unsplash y sirven como referencia visual. Las
  imágenes secundarias de los carruseles son apoyos de la misma categoría;
  conviene reemplazarlas por fotos reales de cada producto.
- El buscador ignora mayúsculas y acentos, y busca en nombre, descripción y
  categoría.
- Las tarjetas de la portada enlazan a `/menu#comidas`, `/menu#postres` o
  `/menu#arreglos`; la página abre el explorador con esa categoría activa.
- Si el catálogo crece, agrega categorías y productos solo en `lib/catalog.ts`:
  la navegación, los contadores, la búsqueda y los filtros se actualizan solos.
