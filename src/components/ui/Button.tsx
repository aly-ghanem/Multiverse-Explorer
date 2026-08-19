"use client";

import { LoaderCircle } from "lucide-react";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonPreview = "hover" | "active" | "disabled" | "loading";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  loading?: boolean;
  preview?: ButtonPreview;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border-portal/50 bg-portal text-portal-ink hover:bg-[#c8ff62] active:bg-[#6fd41c] data-[preview=hover]:bg-[#c8ff62] data-[preview=active]:bg-[#6fd41c]",
  secondary:
    "border-line bg-orbit text-signal hover:bg-orbit-elevated active:bg-void data-[preview=hover]:bg-orbit-elevated data-[preview=active]:bg-void",
  ghost:
    "border-transparent bg-transparent text-nebula hover:bg-orbit hover:text-signal active:bg-orbit-elevated data-[preview=hover]:bg-orbit data-[preview=hover]:text-signal data-[preview=active]:bg-orbit-elevated",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      children,
      className,
      variant = "primary",
      type = "button",
      loading = false,
      preview,
      disabled,
      ...props
    },
    ref,
  ) {
    const isDisabled = disabled || preview === "disabled";
    const isLoading = loading || preview === "loading";

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled || isLoading}
        data-preview={preview}
        className={cn(
          "inline-flex min-h-9 items-center justify-center gap-2 rounded-control border px-3 py-2 font-sans text-[13px] leading-4 font-semibold tracking-[0.01em] transition-[background-color,border-color,color,transform] duration-[var(--motion-snap)] ease-[var(--ease-snap)] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal active:scale-[var(--press-scale)] disabled:cursor-not-allowed disabled:opacity-40 data-[preview=active]:scale-[var(--press-scale)]",
          variantClasses[variant],
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
        ) : null}
        {children}
      </button>
    );
  },
);
