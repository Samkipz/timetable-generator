"use client";

import { useId } from "react";

type Option = { value: string; label: string };

type Props = {
  value: string;
  onValueChange: (value: string) => void;
  options: Option[];
  className?: string;
};

export function Select({ value, onValueChange, options, className }: Props) {
  const id = useId();
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
      className={[
        "h-9 w-full rounded-md border bg-white px-3 text-sm text-black outline-none transition-colors dark:bg-zinc-900 dark:text-white",
        "focus:border-black dark:focus:border-white",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
