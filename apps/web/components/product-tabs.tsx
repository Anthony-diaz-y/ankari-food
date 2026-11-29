"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { CheckIcon } from "./icons";

type ProductTabsProps = {
  detail: string;
  includes: string[];
  notes: string[];
  occasions: string[];
  unit: string;
};

const tabs = [
  { id: "descripcion", label: "Descripción" },
  { id: "incluye", label: "Qué incluye" },
  { id: "detalles", label: "Detalles" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function ProductTabs({
  detail,
  includes,
  notes,
  occasions,
  unit,
}: ProductTabsProps) {
  const [active, setActive] = useState<TabId>("descripcion");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
      return;
    }

    event.preventDefault();

    let next = index;

    if (event.key === "ArrowRight") {
      next = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      next = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = tabs.length - 1;
    }

    const id = tabs[next].id;
    setActive(id);
    refs.current[id]?.focus();
  };

  return (
    <div className="mt-12 border-t border-line pt-8 lg:mt-16">
      <div
        aria-label="Información del producto"
        className="flex flex-wrap gap-x-8 border-b border-line"
        role="tablist"
      >
        {tabs.map((tab, index) => {
          const selected = tab.id === active;

          return (
            <button
              aria-controls={`panel-${tab.id}`}
              aria-selected={selected}
              className={`relative -mb-px border-b-2 pb-3 text-sm font-semibold transition-colors duration-200 ${
                selected
                  ? "border-clay text-cacao"
                  : "border-transparent text-cacao-3 hover:text-cacao"
              }`}
              id={`tab-${tab.id}`}
              key={tab.id}
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
              ref={(node) => {
                refs.current[tab.id] = node;
              }}
              role="tab"
              tabIndex={selected ? 0 : -1}
              type="button"
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="pt-6">
        <div
          aria-labelledby="tab-descripcion"
          hidden={active !== "descripcion"}
          id="panel-descripcion"
          role="tabpanel"
          tabIndex={0}
        >
          <p className="max-w-[66ch] text-pretty text-sm leading-[1.85] text-cacao-2">
            {detail}
          </p>
          <p className="mt-4 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-cacao-3">
            Ideal para
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {occasions.map((occasion) => (
              <span
                className="rounded-full border border-line px-3 py-1 text-xs text-cacao-2"
                key={occasion}
              >
                {occasion}
              </span>
            ))}
          </div>
        </div>

        <div
          aria-labelledby="tab-incluye"
          hidden={active !== "incluye"}
          id="panel-incluye"
          role="tabpanel"
          tabIndex={0}
        >
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-cacao-3">
            Porción · {unit}
          </p>
          <ul className="mt-3 grid max-w-[62ch] gap-2.5 sm:grid-cols-2">
            {includes.map((item) => (
              <li
                className="flex items-start gap-2.5 text-sm leading-relaxed text-cacao-2"
                key={item}
              >
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div
          aria-labelledby="tab-detalles"
          hidden={active !== "detalles"}
          id="panel-detalles"
          role="tabpanel"
          tabIndex={0}
        >
          <ul className="grid max-w-[62ch] gap-2.5">
            {notes.map((note) => (
              <li
                className="flex items-start gap-2.5 text-sm leading-relaxed text-cacao-2"
                key={note}
              >
                <span
                  aria-hidden="true"
                  className="mt-[0.55rem] h-1 w-1 shrink-0 rounded-full bg-clay/70"
                />
                {note}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
