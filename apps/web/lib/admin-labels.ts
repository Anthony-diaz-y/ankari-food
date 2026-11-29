import type { OrderStatus } from "@ankari/contracts";

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export const occasionLabels: Record<string, string> = {
  regalo: "Regalo",
  cumpleanos: "Cumpleaños",
  celebracion: "Celebración",
  compartir: "Para compartir",
  desayuno: "Desayuno",
};

export const categoryLabels: Record<string, string> = {
  comidas: "Comidas",
  postres: "Postres",
  arreglos: "Arreglos",
};
