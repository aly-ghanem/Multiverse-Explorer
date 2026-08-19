"use client";

import { X } from "lucide-react";

import { cn } from "@/lib/utils/cn";

interface CloseButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
}

export function CloseButton({ label, onClick, className }: CloseButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "grid size-9 place-items-center rounded-control border border-line bg-orbit text-signal transition-[background-color,transform] duration-[var(--motion-snap)] ease-[var(--ease-snap)] hover:bg-orbit-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal active:scale-[var(--press-scale)]",
        className,
      )}
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  );
}
