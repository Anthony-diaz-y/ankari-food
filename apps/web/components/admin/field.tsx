import type { ReactNode } from "react";

export const inputClass =
  "h-11 w-full rounded-xl border border-line bg-cream px-4 text-sm text-cacao transition-colors duration-200 placeholder:text-cacao-3/80 focus:border-clay aria-[invalid=true]:border-clay-deep";
export const textareaClass =
  "w-full rounded-xl border border-line bg-cream px-4 py-3 text-sm leading-relaxed text-cacao transition-colors duration-200 placeholder:text-cacao-3/80 focus:border-clay aria-[invalid=true]:border-clay-deep";

type FieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
};

/** Label + control + hint/error wiring. The control must use `id` and `describedBy(id)`. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
  className,
}: FieldProps) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-semibold" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint && !error ? (
        <p className="mt-1.5 text-xs text-cacao-3" id={`${id}-desc`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          className="mt-1.5 text-xs font-semibold text-clay-deep"
          id={`${id}-desc`}
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

export const describedBy = (id: string, active: boolean) =>
  active ? `${id}-desc` : undefined;

export function Notice({
  tone = "error",
  children,
}: {
  tone?: "error" | "success" | "info";
  children: ReactNode;
}) {
  const tones = {
    error: "border-clay/40 bg-cream-2 text-clay-deep",
    success: "border-olive/40 bg-cream-2 text-olive",
    info: "border-honey/60 bg-cream-2 text-cacao-2",
  } as const;
  return (
    <p
      aria-live="polite"
      className={`rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}
      role={tone === "error" ? "alert" : "status"}
    >
      {children}
    </p>
  );
}
