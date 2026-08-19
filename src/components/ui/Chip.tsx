import type { CharacterStatus } from "@/lib/types/character";
import { cn } from "@/lib/utils/cn";

interface ChipProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  type?: "button";
}

const statusTone: Record<CharacterStatus, string> = {
  Alive: "bg-alive-tint text-alive",
  Dead: "bg-dead-tint text-dead",
  unknown: "bg-unknown-tint text-unknown",
};

export function Chip({
  label,
  selected = false,
  onClick,
  type = "button",
}: ChipProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "inline-flex h-7 items-center rounded-pill border px-2.5 font-sans text-[13px] leading-4 font-semibold tracking-[0.01em] transition-[background-color,border-color,color] duration-[var(--motion-snap)] ease-[var(--ease-snap)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal",
        selected
          ? "border-portal/50 bg-portal/15 text-portal"
          : "border-line bg-orbit text-nebula hover:border-portal/40 hover:text-signal",
      )}
    >
      {label}
    </button>
  );
}

export function Badge({
  children,
  tone,
}: {
  children: string;
  tone?: CharacterStatus;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-pill border border-line bg-orbit px-2 font-sans text-[12px] leading-4 font-medium tracking-[0.04em] text-nebula uppercase",
        tone ? statusTone[tone] : null,
      )}
    >
      {children}
    </span>
  );
}
