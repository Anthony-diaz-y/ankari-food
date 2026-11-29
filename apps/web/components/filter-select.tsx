"use client";

import { useId } from "react";
import { ChevronDownIcon } from "./icons";

export type FilterOption = {
  value: string;
  label: string;
  count?: number;
};

type FilterSelectProps = {
  active?: boolean;
  className?: string;
  label: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  value: string;
};

export function FilterSelect({
  active = false,
  className = "",
  label,
  onChange,
  options,
  value,
}: FilterSelectProps) {
  const id = useId();

  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label
        className="eyebrow pl-1 text-[0.58rem] tracking-[0.18em] text-cacao-3"
        htmlFor={id}
      >
        {label}
      </label>

      <div className="relative">
        <select
          className={`h-11 w-full cursor-pointer appearance-none rounded-full border py-0 pl-4 pr-9 text-sm font-medium transition-colors duration-200 focus-visible:outline-offset-2 ${
            active
              ? "border-clay/50 bg-clay/10 text-clay-deep"
              : "border-line bg-cream text-cacao-2 hover:border-cacao/25 hover:text-cacao"
          }`}
          id={id}
          onChange={(event) => onChange(event.target.value)}
          value={value}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
              {option.count !== undefined ? ` (${option.count})` : ""}
            </option>
          ))}
        </select>

        <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cacao-3" />
      </div>
    </div>
  );
}
