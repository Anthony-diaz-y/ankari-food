const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** "2026-06-15" -> "15 de junio de 2026" (no ICU dependency). */
function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const monthName = MONTHS[(month ?? 1) - 1] ?? "";
  return `${day} de ${monthName} de ${year}`;
}

export type WhatsappMessageInput = {
  customerName: string;
  productName: string;
  quantity: number;
  desiredDate: string;
  notes?: string | null;
};

/** Spanish message the customer sends to the shop to confirm the request. */
export function buildWhatsappMessage(input: WhatsappMessageInput): string {
  const lines = [
    `Hola Ankari Food, quisiera encargar ${input.quantity} x ${input.productName} para el ${formatDate(input.desiredDate)}.`,
    `Mi nombre es ${input.customerName}.`,
  ];
  if (input.notes) {
    lines.push(`Notas: ${input.notes}`);
  }
  return lines.join(" ");
}

export function buildWhatsappUrl(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
