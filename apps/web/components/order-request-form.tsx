"use client";

import {
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  buildOrderPayload,
  limaToday,
  submitOrderRequest,
  type OrderField,
  type OrderFieldErrors,
  type OrderFormValues,
} from "@/lib/order-request";
import { whatsappLink } from "@/lib/site";
import { CheckIcon, WhatsappIcon } from "./icons";

type OrderRequestFormProps = {
  productName: string;
  productSlug: string;
};

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "success"; whatsappUrl: string }
  | { kind: "error"; message: string; offerWhatsapp: boolean };

const initialValues: OrderFormValues = {
  customerName: "",
  phone: "",
  quantity: "1",
  desiredDate: "",
  notes: "",
};

const subscribeNever = () => () => {};

const inputClass =
  "h-11 w-full rounded-xl border border-line bg-cream px-4 text-sm text-cacao transition-colors duration-200 placeholder:text-cacao-3/80 focus:border-clay";

export function OrderRequestForm({
  productName,
  productSlug,
}: OrderRequestFormProps) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<OrderFieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  // Undefined on the server/hydration, today's date in Lima on the client.
  const minDate = useSyncExternalStore(
    subscribeNever,
    () => limaToday(),
    () => undefined,
  );

  const sending = status.kind === "sending";

  const update = (field: OrderField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const fallbackHref = whatsappLink(
    `Hola Ankari, me interesa ${productName}. ¿Está disponible?`,
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const built = buildOrderPayload(productSlug, values);
    if (!built.ok) {
      setErrors(built.fieldErrors);
      setStatus({ kind: "idle" });
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      setErrors({});
      setStatus({
        kind: "error",
        message:
          "El formulario no está disponible por ahora. Escríbenos directo por WhatsApp.",
        offerWhatsapp: true,
      });
      return;
    }

    setErrors({});
    setStatus({ kind: "sending" });

    const result = await submitOrderRequest(apiUrl, built.payload);

    switch (result.status) {
      case "success":
        setStatus({ kind: "success", whatsappUrl: result.whatsappUrl });
        window.location.assign(result.whatsappUrl);
        return;
      case "invalid":
        setErrors(result.fieldErrors);
        setStatus({
          kind: "error",
          message: result.message,
          offerWhatsapp: false,
        });
        return;
      case "throttled":
        setStatus({
          kind: "error",
          message: result.message,
          offerWhatsapp: false,
        });
        return;
      default:
        setStatus({
          kind: "error",
          message: result.message,
          offerWhatsapp: true,
        });
    }
  }

  if (status.kind === "success") {
    return (
      <div
        aria-live="polite"
        className="rounded-2xl border border-clay/30 bg-cream-2 p-5"
        role="status"
      >
        <p className="flex items-center gap-2 font-display text-xl">
          <CheckIcon className="h-4 w-4 text-clay-deep" />
          ¡Solicitud enviada!
        </p>
        <p className="mt-2 text-sm leading-relaxed text-cacao-2">
          Abrimos WhatsApp para confirmar tu pedido de {productName}. Si no se
          abrió, usa el botón.
        </p>
        <a
          className="btn btn-primary mt-4 w-full"
          href={status.whatsappUrl}
          rel="noreferrer"
          target="_blank"
        >
          <WhatsappIcon className="h-4 w-4" />
          Continuar en WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form
      aria-labelledby="order-form-title"
      className="rounded-2xl border border-line bg-cream-2/60 p-5"
      noValidate
      onSubmit={onSubmit}
    >
      <h2 className="font-display text-xl" id="order-form-title">
        Solicitar este pedido
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-cacao-3">
        Déjanos tus datos y lo confirmamos por WhatsApp. No hay pago en línea.
      </p>

      <div className="mt-4 grid gap-3.5">
        <Field error={errors.customerName} id="order-name" label="Nombre">
          <input
            aria-describedby={
              errors.customerName ? "order-name-error" : undefined
            }
            aria-invalid={Boolean(errors.customerName)}
            autoComplete="name"
            className={inputClass}
            id="order-name"
            maxLength={100}
            onChange={(event) => update("customerName", event.target.value)}
            required
            type="text"
            value={values.customerName}
          />
        </Field>

        <Field error={errors.phone} id="order-phone" label="Celular">
          <input
            aria-describedby={errors.phone ? "order-phone-error" : undefined}
            aria-invalid={Boolean(errors.phone)}
            autoComplete="tel"
            className={inputClass}
            id="order-phone"
            inputMode="tel"
            onChange={(event) => update("phone", event.target.value)}
            placeholder="999 999 999"
            required
            type="tel"
            value={values.phone}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field error={errors.quantity} id="order-quantity" label="Cantidad">
            <input
              aria-describedby={
                errors.quantity ? "order-quantity-error" : undefined
              }
              aria-invalid={Boolean(errors.quantity)}
              className={inputClass}
              id="order-quantity"
              inputMode="numeric"
              max={50}
              min={1}
              onChange={(event) => update("quantity", event.target.value)}
              required
              type="number"
              value={values.quantity}
            />
          </Field>

          <Field
            error={errors.desiredDate}
            id="order-date"
            label="Fecha deseada"
          >
            <input
              aria-describedby={
                errors.desiredDate ? "order-date-error" : undefined
              }
              aria-invalid={Boolean(errors.desiredDate)}
              className={inputClass}
              id="order-date"
              min={minDate}
              onChange={(event) => update("desiredDate", event.target.value)}
              required
              type="date"
              value={values.desiredDate}
            />
          </Field>
        </div>

        <Field error={errors.notes} id="order-notes" label="Notas (opcional)">
          <textarea
            aria-describedby={errors.notes ? "order-notes-error" : undefined}
            aria-invalid={Boolean(errors.notes)}
            className={`${inputClass} h-24 py-3`}
            id="order-notes"
            maxLength={500}
            onChange={(event) => update("notes", event.target.value)}
            placeholder="Dedicatoria, alergias, hora de entrega..."
            value={values.notes}
          />
        </Field>
      </div>

      <div aria-live="polite" role="status">
        {status.kind === "error" ? (
          <div className="mt-4 rounded-xl border border-clay/40 bg-cream p-3 text-sm text-clay-deep">
            <p>{status.message}</p>
            {status.offerWhatsapp ? (
              <a
                className="mt-2 inline-flex items-center gap-2 font-semibold underline underline-offset-4"
                href={fallbackHref}
                rel="noreferrer"
                target="_blank"
              >
                <WhatsappIcon className="h-4 w-4" />
                Escribir por WhatsApp
              </a>
            ) : null}
          </div>
        ) : null}
      </div>

      <button
        className="btn btn-primary mt-4 w-full disabled:cursor-not-allowed disabled:opacity-60"
        disabled={sending}
        type="submit"
      >
        {sending ? "Enviando..." : "Enviar solicitud"}
      </button>
    </form>
  );
}

function Field({
  children,
  error,
  id,
  label,
}: {
  children: ReactNode;
  error?: string;
  id: string;
  label: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        className="eyebrow pl-1 text-[0.58rem] tracking-[0.18em] text-cacao-3"
        htmlFor={id}
      >
        {label}
      </label>
      {children}
      {error ? (
        <p className="pl-1 text-xs text-clay-deep" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
