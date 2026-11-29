"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import { categoryIds, occasionIds } from "@ankari/contracts";
import { uploadSignatureAction } from "@/app/admin/actions";
import type { ActionState } from "@/lib/admin-errors";
import { categoryLabels, occasionLabels } from "@/lib/admin-labels";
import { slugify, type ProductFormValues } from "@/lib/admin-product-form";
import {
  isHttpUrl,
  uploadToCloudinary,
  validateImageFile,
} from "@/lib/cloudinary-upload";
import { Field, Notice, describedBy, inputClass, textareaClass } from "./field";

type ProductFormProps = {
  action: (previous: ActionState, formData: FormData) => Promise<ActionState>;
  initialValues: ProductFormValues;
  /** New products suggest the slug from the name until it is edited by hand. */
  suggestSlug: boolean;
  submitLabel: string;
};

const initialState: ActionState = { ok: false };
const MAX_IMAGES = 10;

export function ProductForm({
  action,
  initialValues,
  suggestSlug,
  submitLabel,
}: ProductFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [values, setValues] = useState(initialValues);
  const [slugEdited, setSlugEdited] = useState(!suggestSlug);
  const [images, setImages] = useState(initialValues.images);
  const [imageUrl, setImageUrl] = useState("");
  const [imageNotice, setImageNotice] = useState<{
    tone: "error" | "info";
    text: string;
  } | null>(null);
  const [uploading, setUploading] = useState(false);

  const errors = state.fieldErrors ?? {};
  const set = <K extends keyof ProductFormValues>(
    key: K,
    value: ProductFormValues[K],
  ) => setValues((current) => ({ ...current, [key]: value }));

  const text = (key: keyof ProductFormValues) => ({
    id: key,
    name: key,
    value: values[key] as string,
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": describedBy(key, Boolean(errors[key])),
    onChange: (
      event: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => set(key, event.target.value as never),
  });

  function onNameChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.target.value;
    setValues((current) => ({
      ...current,
      name,
      slug: slugEdited ? current.slug : slugify(name),
    }));
  }

  function toggleOccasion(id: string, checked: boolean) {
    set(
      "occasions",
      checked
        ? [...values.occasions, id]
        : values.occasions.filter((item) => item !== id),
    );
  }

  function addImage(url: string) {
    setImages((current) =>
      current.includes(url) || current.length >= MAX_IMAGES
        ? current
        : [...current, url],
    );
  }

  function moveImage(index: number, delta: number) {
    setImages((current) => {
      const target = index + delta;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function addPastedUrl() {
    const url = imageUrl.trim();
    if (!isHttpUrl(url) && !url.startsWith("/")) {
      setImageNotice({
        tone: "error",
        text: "Pega una URL que empiece con https:// (o una ruta como /images/foto.jpg).",
      });
      return;
    }
    setImageNotice(null);
    addImage(url);
    setImageUrl("");
  }

  async function onFiles(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (files.length === 0) return;

    setImageNotice(null);
    setUploading(true);
    try {
      for (const file of files) {
        const problem = validateImageFile(file);
        if (problem) {
          setImageNotice({ tone: "error", text: `${file.name}: ${problem}` });
          continue;
        }
        const signed = await uploadSignatureAction();
        if (!signed.ok) {
          setImageNotice({
            tone: signed.unconfigured ? "info" : "error",
            text: signed.message,
          });
          break;
        }
        try {
          addImage(await uploadToCloudinary(file, signed.signature));
        } catch (error) {
          setImageNotice({
            tone: "error",
            text: error instanceof Error ? error.message : "Falló la subida.",
          });
          break;
        }
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={formAction} className="grid max-w-3xl gap-6" noValidate>
      {state.message ? <Notice>{state.message}</Notice> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field error={errors.name} id="name" label="Nombre">
          <input
            {...text("name")}
            className={inputClass}
            onChange={onNameChange}
            required
          />
        </Field>
        <Field
          error={errors.slug}
          hint="Se usa en la URL del producto. Solo minúsculas, números y guiones."
          id="slug"
          label="Slug"
        >
          <input
            {...text("slug")}
            aria-describedby={describedBy("slug", true)}
            className={inputClass}
            onChange={(event) => {
              setSlugEdited(true);
              set("slug", event.target.value);
            }}
            required
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field error={errors.category} id="category" label="Categoría">
          <select {...text("category")} className={inputClass}>
            {categoryIds.map((id) => (
              <option key={id} value={id}>
                {categoryLabels[id]}
              </option>
            ))}
          </select>
        </Field>
        <Field
          error={errors.unit}
          hint="Ej. porción, caja de 6, bandeja."
          id="unit"
          label="Unidad"
        >
          <input
            {...text("unit")}
            aria-describedby={describedBy("unit", true)}
            className={inputClass}
            required
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          error={errors.price}
          hint="En soles. Puedes usar coma o punto."
          id="price"
          label="Precio (S/)"
        >
          <input
            {...text("price")}
            aria-describedby={describedBy("price", true)}
            className={inputClass}
            inputMode="decimal"
            required
          />
        </Field>
        <Field
          error={errors.comparePrice}
          hint="Opcional. Debe ser mayor que el precio; se muestra tachado."
          id="comparePrice"
          label="Precio anterior (S/)"
        >
          <input
            {...text("comparePrice")}
            aria-describedby={describedBy("comparePrice", true)}
            className={inputClass}
            inputMode="decimal"
          />
        </Field>
      </div>

      <Field
        error={errors.description}
        id="description"
        label="Descripción corta"
      >
        <textarea {...text("description")} className={textareaClass} rows={2} />
      </Field>
      <Field error={errors.detail} id="detail" label="Detalle">
        <textarea {...text("detail")} className={textareaClass} rows={5} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          error={errors.includes}
          hint="Un elemento por línea."
          id="includes"
          label="Incluye"
        >
          <textarea
            {...text("includes")}
            aria-describedby={describedBy("includes", true)}
            className={textareaClass}
            rows={5}
          />
        </Field>
        <Field
          error={errors.notes}
          hint="Una nota por línea."
          id="notes"
          label="Notas"
        >
          <textarea
            {...text("notes")}
            aria-describedby={describedBy("notes", true)}
            className={textareaClass}
            rows={5}
          />
        </Field>
      </div>

      <fieldset className="rounded-xl border border-line p-4">
        <legend className="px-2 text-sm font-semibold">Ocasiones</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          {occasionIds.map((id) => (
            <label
              className="flex min-h-11 items-center gap-2 text-sm"
              key={id}
            >
              <input
                checked={values.occasions.includes(id)}
                className="h-4 w-4 accent-clay"
                name="occasions"
                onChange={(event) => toggleOccasion(id, event.target.checked)}
                type="checkbox"
                value={id}
              />
              {occasionLabels[id]}
            </label>
          ))}
        </div>
        {errors.occasions ? (
          <p className="mt-1 text-xs font-semibold text-clay-deep">
            {errors.occasions}
          </p>
        ) : null}
      </fieldset>

      <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
        <input
          checked={values.favorite}
          className="h-4 w-4 accent-clay"
          name="favorite"
          onChange={(event) => set("favorite", event.target.checked)}
          type="checkbox"
        />
        Producto favorito (destacado)
      </label>

      <fieldset className="grid gap-4 rounded-xl border border-line p-4">
        <legend className="px-2 text-sm font-semibold">
          Imágenes ({images.length}/{MAX_IMAGES})
        </legend>
        <p className="text-xs text-cacao-3">
          La primera imagen es la principal. Se requiere al menos una.
        </p>

        {images.map((url) => (
          <input key={url} name="images" type="hidden" value={url} />
        ))}

        {images.length > 0 ? (
          <ul className="grid gap-3">
            {images.map((url, index) => (
              <li
                className="flex flex-wrap items-center gap-3 rounded-xl bg-cream-2 p-2"
                key={url}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of arbitrary hosts */}
                <img
                  alt={`Imagen ${index + 1}`}
                  className="h-16 w-16 rounded-lg object-cover"
                  height={64}
                  src={url}
                  width={64}
                />
                <span className="min-w-0 flex-1 truncate text-xs text-cacao-3">
                  {url}
                </span>
                <div className="flex gap-1">
                  <button
                    aria-label={`Subir imagen ${index + 1}`}
                    className="btn btn-outline min-h-11 px-3"
                    disabled={index === 0}
                    onClick={() => moveImage(index, -1)}
                    type="button"
                  >
                    ↑
                  </button>
                  <button
                    aria-label={`Bajar imagen ${index + 1}`}
                    className="btn btn-outline min-h-11 px-3"
                    disabled={index === images.length - 1}
                    onClick={() => moveImage(index, 1)}
                    type="button"
                  >
                    ↓
                  </button>
                  <button
                    aria-label={`Quitar imagen ${index + 1}`}
                    className="btn btn-outline min-h-11 px-3"
                    onClick={() =>
                      setImages((current) =>
                        current.filter((_, i) => i !== index),
                      )
                    }
                    type="button"
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        {errors.images ? (
          <p className="text-xs font-semibold text-clay-deep" role="alert">
            {errors.images}
          </p>
        ) : null}

        <Field id="imageFile" label="Subir imágenes a Cloudinary">
          <input
            accept="image/*"
            className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-cream-3 file:px-4 file:py-2.5 file:text-sm file:font-semibold"
            disabled={uploading || images.length >= MAX_IMAGES}
            id="imageFile"
            multiple
            onChange={onFiles}
            type="file"
          />
        </Field>
        {uploading ? <Notice tone="info">Subiendo imagen…</Notice> : null}
        {imageNotice ? (
          <Notice tone={imageNotice.tone}>{imageNotice.text}</Notice>
        ) : null}

        <div className="flex flex-wrap items-end gap-3">
          <Field
            className="min-w-0 flex-1"
            id="imageUrl"
            label="O pega la URL de una imagen"
          >
            <input
              className={inputClass}
              id="imageUrl"
              onChange={(event) => setImageUrl(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addPastedUrl();
                }
              }}
              placeholder="https://…"
              type="url"
              value={imageUrl}
            />
          </Field>
          <button
            className="btn btn-outline"
            onClick={addPastedUrl}
            type="button"
          >
            Agregar URL
          </button>
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <button
          className="btn btn-primary"
          disabled={pending || uploading}
          type="submit"
        >
          {pending ? "Guardando…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
