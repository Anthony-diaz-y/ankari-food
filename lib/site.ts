export const site = {
  name: "Ankari Food",
  tagline: "Cocina y repostería artesanal",
  description:
    "Comidas, postres y arreglos hechos por encargo. Ingredientes de temporada, recetas de casa y ese detalle que convierte una fecha cualquiera en una celebración.",
  city: "Lima, Perú",
  phoneDisplay: "+51 940 343 901",
  whatsappNumber: "51940343901",
  email: "hola@ankarifood.com",
  instagramHandle: "@ankarifood",
  instagramUrl: "https://instagram.com/ankarifood",
  hours: "Lunes a viernes, 9:00 a 19:00",
  leadTime:
    "al menos 3 horas para pedidos pequeños y 48 horas para arreglos o pedidos grandes",
  leadTimeShort: "3–48 h",
  delivery: "Entrega local en Lima",
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const orderLink = whatsappLink(
  "Hola Ankari, me gustaría hacer un pedido. ¿Me ayudan a elegir?",
);

export const navItems = [
  { label: "Menú", href: "/menu" },
  { label: "Nosotros", href: "/#nosotros" },
  { label: "Cómo pedir", href: "/#como-pedir" },
  { label: "Contacto", href: "/#contacto" },
] as const;
