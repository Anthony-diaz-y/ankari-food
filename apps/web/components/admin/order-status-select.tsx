"use client";

import { useState, useTransition } from "react";
import { orderStatuses, type OrderStatus } from "@ankari/contracts";
import { updateOrderStatusAction } from "@/app/admin/actions";
import { orderStatusLabels } from "@/lib/admin-labels";

type Props = { id: string; status: OrderStatus; customerName: string };

export function OrderStatusSelect({ id, status, customerName }: Props) {
  const [current, setCurrent] = useState(status);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onChange(next: OrderStatus) {
    const previous = current;
    setCurrent(next);
    setMessage(null);
    startTransition(async () => {
      const result = await updateOrderStatusAction(id, next);
      if (!result.ok) {
        setCurrent(previous);
        setMessage(result.message ?? "No se pudo actualizar.");
      }
    });
  }

  return (
    <div>
      <select
        aria-label={`Estado del pedido de ${customerName}`}
        className="h-10 rounded-xl border border-line bg-cream px-3 text-sm"
        disabled={pending}
        onChange={(event) => onChange(event.target.value as OrderStatus)}
        value={current}
      >
        {orderStatuses.map((value) => (
          <option key={value} value={value}>
            {orderStatusLabels[value]}
          </option>
        ))}
      </select>
      {message ? (
        <p className="mt-1 text-xs font-semibold text-clay-deep" role="alert">
          {message}
        </p>
      ) : null}
    </div>
  );
}
