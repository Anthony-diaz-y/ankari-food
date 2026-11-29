"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";
import type { ActionState } from "@/lib/admin-errors";
import { Field, Notice, describedBy, inputClass } from "./field";

const initial: ActionState = { ok: false };

export function LoginForm({ expired }: { expired: boolean }) {
  const [state, action, pending] = useActionState(loginAction, initial);

  return (
    <form action={action} className="grid gap-5" noValidate>
      {state.message ? (
        <Notice>{state.message}</Notice>
      ) : expired ? (
        <Notice tone="info">Tu sesión expiró. Ingresa de nuevo.</Notice>
      ) : null}

      <Field id="email" label="Correo">
        <input
          autoComplete="username"
          className={inputClass}
          id="email"
          name="email"
          required
          type="email"
        />
      </Field>
      <Field id="password" label="Contraseña">
        <input
          aria-describedby={describedBy("password", false)}
          autoComplete="current-password"
          className={inputClass}
          id="password"
          name="password"
          required
          type="password"
        />
      </Field>

      <button className="btn btn-primary" disabled={pending} type="submit">
        {pending ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
