import type { InputHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  trailing?: ReactNode;
  preview?: "focus" | "error";
}

export function Input({
  label,
  error,
  trailing,
  preview,
  className,
  id,
  ...props
}: InputProps) {
  const describedBy =
    error || preview === "error" ? `${id ?? "input"}-error` : undefined;
  const showError = Boolean(error) || preview === "error";

  return (
    <label className="block min-w-0">
      {label ? (
        <span className="mb-1.5 block font-sans text-[12px] leading-4 font-medium tracking-[0.04em] text-nebula uppercase">
          {label}
        </span>
      ) : null}
      <span className="relative block">
        <input
          id={id}
          aria-invalid={showError}
          aria-describedby={describedBy}
          data-preview={preview}
          className={cn(
            "w-full rounded-control border bg-orbit py-2 pr-10 pl-3 font-sans text-[15px] leading-6 text-signal outline-none placeholder:text-nebula-muted",
            "border-line transition-[border-color,box-shadow] duration-[var(--motion-snap)] ease-[var(--ease-snap)]",
            "focus-visible:border-portal/50 focus-visible:shadow-[0_0_0_1px_color-mix(in_srgb,var(--portal)_40%,transparent)] focus-visible:outline-none",
            "data-[preview=focus]:border-portal/50 data-[preview=focus]:shadow-[0_0_0_1px_color-mix(in_srgb,var(--portal)_40%,transparent)]",
            showError &&
              "border-dead focus-visible:border-dead focus-visible:shadow-[0_0_0_1px_color-mix(in_srgb,var(--dead)_40%,transparent)]",
            className,
          )}
          {...props}
        />
        {trailing ? (
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
            {trailing}
          </span>
        ) : null}
      </span>
      {showError ? (
        <span
          id={describedBy}
          className="mt-1.5 block font-sans text-[12px] leading-4 text-dead"
        >
          {error ?? "Enter a valid value"}
        </span>
      ) : null}
    </label>
  );
}
