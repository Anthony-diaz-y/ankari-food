"use client";

import { useActionState } from "react";
import type { Category } from "@ankari/contracts";
import { updateCategoryAction } from "@/app/admin/actions";
import type { ActionState } from "@/lib/admin-errors";
import { Field, Notice, describedBy, inputClass, textareaClass } from "./field";

const initial: ActionState = { ok: false };

export function CategoryForm({ category }: { category: Category }) {
  const [state, action, pending] = useActionState(
    updateCategoryAction,
    initial,
  );
  const errors = state.fieldErrors ?? {};
  const key = (name: string) => `${category.id}-${name}`;

  return (
    <form
      action={action}
      className="grid gap-4 rounded-2xl border border-line bg-cream-2 p-5"
    >
      <input name="id" type="hidden" value={category.id} />
      <h2 className="font-display text-xl capitalize">{category.id}</h2>

      {state.message ? (
        <Notice tone={state.ok ? "success" : "error"}>{state.message}</Notice>
      ) : null}

      <Field error={errors.name} id={key("name")} label="Nombre">
        <input
          aria-describedby={describedBy(key("name"), Boolean(errors.name))}
          aria-invalid={Boolean(errors.name)}
          className={inputClass}
          defaultValue={category.name}
          id={key("name")}
          name="name"
          required
        />
      </Field>
      <Field
        error={errors.description}
        id={key("description")}
        label="Descripción"
      >
        <textarea
          aria-describedby={describedBy(
            key("description"),
            Boolean(errors.description),
          )}
          aria-invalid={Boolean(errors.description)}
          className={textareaClass}
          defaultValue={category.description}
          id={key("description")}
          name="description"
          required
          rows={3}
        />
      </Field>
      <Field
        error={errors.image}
        hint="Ruta (/images/…) o URL de la imagen."
        id={key("image")}
        label="Imagen"
      >
        <input
          aria-describedby={describedBy(key("image"), true)}
          aria-invalid={Boolean(errors.image)}
          className={inputClass}
          defaultValue={category.image}
          id={key("image")}
          name="image"
          required
        />
      </Field>

      <button
        className="btn btn-primary justify-self-start"
        disabled={pending}
        type="submit"
      >
        {pending ? "Guardando…" : "Guardar"}
      </button>
    </form>
  );
}
