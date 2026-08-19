import type { CharacterStatus } from "@/lib/types/character";
import { cn } from "@/lib/utils/cn";

interface StatusBadgeProps {
  status: CharacterStatus;
}

const statusStyles: Record<CharacterStatus, string> = {
  Alive: "bg-alive-tint text-alive",
  Dead: "bg-dead-tint text-dead",
  unknown: "bg-unknown-tint text-unknown",
};

const statusDot: Record<CharacterStatus, string> = {
  Alive: "bg-alive",
  Dead: "bg-dead",
  unknown: "bg-unknown",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-pill px-2 font-sans text-[12px] leading-4 font-medium tracking-[0.04em]",
        statusStyles[status],
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", statusDot[status])}
      />
      {status}
    </span>
  );
}
