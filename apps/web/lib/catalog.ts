export type CategoryId = "comidas" | "postres" | "arreglos";

export type OccasionId =
  "regalo" | "cumpleanos" | "celebracion" | "compartir" | "desayuno";

export type Category = {
  id: CategoryId;
  name: string;
  description: string;
  image: string;
};

export type Occasion = {
  id: OccasionId;
  name: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  description: string;
  detail: string;
  includes: string[];
  notes: string[];
  price: number;
  comparePrice?: number;
  unit: string;
  images: string[];
  occasions: OccasionId[];
  favorite?: boolean;
};

export const categories: Category[] = [
  {
    id: "comidas",
    name: "Comidas",
    description: "Platos para compartir, listos para servir.",
    image: "/images/cat-comidas.jpg",
  },
  {
    id: "postres",
    name: "Postres",
    description: "Tartas, galletas y algo de chocolate.",
    image: "/images/cat-postres.jpg",
  },
  {
    id: "arreglos",
    name: "Arreglos",
    description: "Cajas y desayunos para regalar.",
    image: "/images/cat-arreglos.jpg",
  },
];

export const occasions: Occasion[] = [
  { id: "regalo", name: "Para regalar" },
  { id: "cumpleanos", name: "Cumpleaños" },
  { id: "celebracion", name: "Celebración" },
  { id: "compartir", name: "Para compartir" },
  { id: "desayuno", name: "Desayuno" },
];

export const priceRanges = [
  { id: "hasta-150", name: "Hasta S/ 150", min: 0, max: 150 },
  { id: "150-300", name: "S/ 150 – 300", min: 150, max: 300 },
  { id: "300-450", name: "S/ 300 – 450", min: 300, max: 450 },
  { id: "450-mas", name: "Más de S/ 450", min: 450, max: Infinity },
] as const;

export type PriceRangeId = (typeof priceRanges)[number]["id"];

export const products: Product[] = [
  {
    id: "pasta-pesto",
    slug: "pasta-al-pesto",
    name: "Pasta al pesto de la casa",
    category: "comidas",
    description:
      "Albahaca, piñón y tomate cherry. Se sirve lista para la mesa.",
    detail:
      "Pasta fresca con pesto de albahaca recién molido, piñones tostados y tomate cherry confitado. Llega lista para servir y solo necesita unos minutos de horno para recuperar su punto.",
    includes: [
      "Fuente para 2 personas",
      "Pesto de albahaca y piñón",
      "Tomate cherry confitado",
      "Queso parmesano aparte",
    ],
    notes: [
      "Anticipación: al menos 3 horas para pedidos pequeños y 48 horas para pedidos grandes",
      "Consumir el mismo día de la entrega",
      "Se puede preparar sin frutos secos",
    ],
    price: 180,
    comparePrice: 210,
    unit: "para 2 personas",
    images: [
      "/images/lasagna.jpg",
      "/images/story.jpg",
      "/images/cat-comidas.jpg",
    ],
    occasions: ["compartir", "celebracion"],
    favorite: true,
  },
  {
    id: "carne-parrilla",
    slug: "carne-a-la-parrilla",
    name: "Carne a la parrilla",
    category: "comidas",
    description: "Corte del día con papas rústicas y chimichurri fresco.",
    detail:
      "Corte del día marinado en hierbas y sellado a la parrilla. Se entrega con papas rústicas doradas y chimichurri preparado en casa, listo para emplatar.",
    includes: [
      "Corte del día para 2 personas",
      "Papas rústicas al romero",
      "Chimichurri fresco",
      "Ensalada verde de temporada",
    ],
    notes: [
      "Punto de cocción se confirma por WhatsApp",
      "Anticipación: al menos 3 horas para pedidos pequeños y 48 horas para pedidos grandes",
      "Recomendamos servir dentro de la primera hora",
    ],
    price: 260,
    comparePrice: 290,
    unit: "para 2 personas",
    images: [
      "/images/pollo.jpg",
      "/images/cat-comidas.jpg",
      "/images/story.jpg",
    ],
    occasions: ["compartir", "celebracion"],
  },
  {
    id: "bowl-temporada",
    slug: "bowl-de-temporada",
    name: "Bowl de temporada",
    category: "comidas",
    description: "Vegetales asados, garbanzo y aderezo cremoso de hierbas.",
    detail:
      "Un bowl generoso con vegetales de temporada asados al horno, garbanzos crocantes, hojas verdes y aderezo cremoso de hierbas. Una opción ligera que también funciona como entrada para compartir.",
    includes: [
      "Porción individual abundante",
      "Vegetales asados de temporada",
      "Garbanzos crocantes",
      "Aderezo de hierbas aparte",
    ],
    notes: [
      "Disponible en versión vegana",
      "Anticipación: al menos 3 horas para pedidos pequeños y 48 horas para pedidos grandes",
      "Consumir el mismo día de la entrega",
    ],
    price: 150,
    comparePrice: 175,
    unit: "porción individual",
    images: [
      "/images/bowl.jpg",
      "/images/story.jpg",
      "/images/cat-comidas.jpg",
    ],
    occasions: ["compartir"],
  },
  {
    id: "tarta-chocolate",
    slug: "tarta-de-chocolate",
    name: "Tarta de chocolate",
    category: "postres",
    description: "Bizcocho húmedo, ganache brillante y un toque de sal de mar.",
    detail:
      "Bizcocho de cacao intenso, húmedo y sin excesos de azúcar, cubierto con ganache brillante de chocolate 70% y un hilo de sal de mar que afina el dulzor.",
    includes: [
      "Tarta de 18 cm · 8 porciones",
      "Ganache de chocolate 70%",
      "Dedicatoria escrita a mano",
      "Caja de transporte rígida",
    ],
    notes: [
      "Se prepara con 48 horas de anticipación",
      "Mantener refrigerada y atemperar 20 min antes",
      "Dedicatoria personalizada sin costo",
    ],
    price: 280,
    comparePrice: 320,
    unit: "8 porciones",
    images: [
      "/images/tarta-chocolate.jpg",
      "/images/hero.jpg",
      "/images/cat-postres.jpg",
    ],
    occasions: ["cumpleanos", "celebracion", "regalo"],
    favorite: true,
  },
  {
    id: "tarta-frutos",
    slug: "tarta-de-frutos-rojos",
    name: "Tarta de frutos rojos",
    category: "postres",
    description: "Vainilla, crema batida y fruta fresca de temporada.",
    detail:
      "Bizcocho de vainilla con crema batida ligeramente endulzada y frutos rojos frescos de temporada. La tarta que siempre funciona para cumpleaños y mesas dulces.",
    includes: [
      "Tarta de 22 cm · 10 porciones",
      "Crema batida de vainilla",
      "Frutos rojos frescos de temporada",
      "Dedicatoria escrita a mano",
    ],
    notes: [
      "Se prepara con 48 horas de anticipación",
      "Mantener refrigerada hasta servir",
      "La fruta varía según temporada",
    ],
    price: 320,
    comparePrice: 360,
    unit: "10 porciones",
    images: [
      "/images/cheesecake.jpg",
      "/images/hero.jpg",
      "/images/cat-postres.jpg",
    ],
    occasions: ["cumpleanos", "celebracion"],
  },
  {
    id: "galletas-chocolate",
    slug: "galletas-de-chocolate",
    name: "Galletas de chocolate",
    category: "postres",
    description: "Mantequilla, chocolate 70% y sal de mar. Recién horneadas.",
    detail:
      "Galletas de mantequilla con trozos de chocolate 70% y una pizca de sal de mar. Se hornean el mismo día de la entrega para que lleguen con el centro todavía tierno.",
    includes: [
      "Docena de galletas",
      "Chocolate 70% en trozos",
      "Bolsa de papel sellada",
      "Etiqueta de ingredientes",
    ],
    notes: [
      "Se hornean el mismo día de la entrega",
      "Se mantienen tiernas hasta por 3 días",
      "Ideal para acompañar café o té",
    ],
    price: 120,
    comparePrice: 140,
    unit: "docena",
    images: [
      "/images/galletas.jpg",
      "/images/tarta-chocolate.jpg",
      "/images/cat-postres.jpg",
    ],
    occasions: ["regalo", "compartir", "cumpleanos"],
  },
  {
    id: "panna-cotta",
    slug: "panna-cotta-de-fresa",
    name: "Panna cotta de fresa",
    category: "postres",
    description: "Crema de vainilla con fresas maceradas y un hilo de miel.",
    detail:
      "Crema de vainilla sedosa y apenas dulce, coronada con fresas maceradas en su jugo y un hilo de miel de la casa. Se entrega en vaso individual listo para servir.",
    includes: [
      "2 vasos individuales",
      "Fresas maceradas de temporada",
      "Miel de la casa",
      "Cucharitas de madera",
    ],
    notes: [
      "Se prepara con 48 horas de anticipación",
      "Mantener refrigerada hasta servir",
      "Disponible también en vasos de 4 onzas",
    ],
    price: 90,
    comparePrice: 110,
    unit: "porción individual",
    images: [
      "/images/cat-postres.jpg",
      "/images/cheesecake.jpg",
      "/images/hero.jpg",
    ],
    occasions: ["compartir", "celebracion"],
  },
  {
    id: "caja-celebracion",
    slug: "caja-celebracion",
    name: "Caja celebración",
    category: "arreglos",
    description:
      "Selección de postres en caja de regalo, lista para sorprender.",
    detail:
      "Una caja con seis postres elegidos por nosotros según la temporada: tartaletas, macarons, brownies y algo de chocolate. Va armada con papel de seda, listón y tarjeta escrita a mano.",
    includes: [
      "6 postres surtidos",
      "Caja de regalo con listón",
      "Tarjeta con dedicatoria",
      "Servilletas y cubiertos de madera",
    ],
    notes: [
      "Contenido varía según temporada",
      "Se prepara con 48 horas de anticipación",
      "Entrega local en Lima el mismo día coordinado",
    ],
    price: 480,
    comparePrice: 540,
    unit: "6 piezas",
    images: [
      "/images/cat-arreglos.jpg",
      "/images/cand-macarons.jpg",
      "/images/cand-breakfast.jpg",
    ],
    occasions: ["regalo", "celebracion", "cumpleanos"],
    favorite: true,
  },
  {
    id: "desayuno-cama",
    slug: "desayuno-a-la-cama",
    name: "Desayuno a la cama",
    category: "arreglos",
    description:
      "Tostadas, fruta, café y algo dulce. Llega montado en charola.",
    detail:
      "Un desayuno completo montado en charola de madera: tostadas, fruta de temporada, café listo para servir y una selección de dulces de la casa. Pensado para regalar una mañana entera.",
    includes: [
      "Charola de madera de regalo",
      "Tostadas y mermelada de temporada",
      "Fruta fresca picada",
      "Café o infusión para 2 personas",
      "Dos piezas dulces del día",
    ],
    notes: [
      "Se programa con 48 horas de anticipación",
      "Entrega desde las 8:00 a.m. en Lima",
      "Incluye tarjeta con mensaje personalizado",
    ],
    price: 420,
    comparePrice: 480,
    unit: "para 2 personas",
    images: [
      "/images/cand-breakfast.jpg",
      "/images/story.jpg",
      "/images/cat-arreglos.jpg",
    ],
    occasions: ["regalo", "desayuno", "celebracion"],
  },
  {
    id: "caja-macarons",
    slug: "caja-de-macarons",
    name: "Caja de macarons",
    category: "arreglos",
    description: "Doce macarons de temporada en caja de regalo con listón.",
    detail:
      "Doce macarons de almendra con rellenos de temporada: frambuesa, pistacho, chocolate y vainilla. Se presentan en caja de regalo con listón de algodón.",
    includes: [
      "12 macarons surtidos",
      "Caja de regalo con listón",
      "Tarjeta con dedicatoria",
      "Guía de sabores",
    ],
    notes: [
      "Se preparan con 48 horas de anticipación",
      "Mantener en refrigeración hasta servir",
      "Sabores sujetos a disponibilidad de temporada",
    ],
    price: 360,
    comparePrice: 400,
    unit: "12 piezas",
    images: [
      "/images/cand-macarons.jpg",
      "/images/cat-arreglos.jpg",
      "/images/cand-breakfast.jpg",
    ],
    occasions: ["regalo", "celebracion"],
  },
];

export const sortOptions = [
  { id: "recomendados", name: "Recomendados" },
  { id: "precio-asc", name: "Precio: menor a mayor" },
  { id: "precio-desc", name: "Precio: mayor a menor" },
  { id: "nombre", name: "Nombre: A – Z" },
] as const;

export type SortId = (typeof sortOptions)[number]["id"];

export function categoryName(id: CategoryId) {
  return categories.find((category) => category.id === id)?.name ?? "";
}

export function occasionName(id: OccasionId) {
  return occasions.find((occasion) => occasion.id === id)?.name ?? "";
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function discountPercent(product: Product) {
  if (!product.comparePrice || product.comparePrice <= product.price) {
    return 0;
  }

  return Math.round((1 - product.price / product.comparePrice) * 100);
}

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getRelatedProducts(product: Product, limit = 4) {
  const sameCategory = products.filter(
    (item) => item.id !== product.id && item.category === product.category,
  );

  const rest = products.filter(
    (item) => item.id !== product.id && item.category !== product.category,
  );

  return [...sameCategory, ...rest].slice(0, limit);
}
