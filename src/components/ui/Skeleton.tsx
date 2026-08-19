import { cn } from "@/lib/utils/cn";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-control bg-orbit-elevated",
        className,
      )}
      aria-hidden="true"
    />
  );
}

export function CharacterCardSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-card border border-line bg-orbit"
      aria-hidden="true"
    >
      <Skeleton className="aspect-square rounded-none" />
      <div className="space-y-2 p-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  );
}

export function CharacterGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: count }, (_, index) => (
        <CharacterCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function CharacterDetailSkeleton() {
  return (
    <div
      className="grid gap-6 p-5 sm:grid-cols-[minmax(14rem,18rem)_1fr] sm:p-8"
      aria-hidden="true"
    >
      <Skeleton className="aspect-square rounded-overlay" />
      <div className="min-w-0">
        <div className="mb-6 space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-64 max-w-full" />
          <Skeleton className="h-6 w-20 rounded-pill" />
        </div>
        <div className="grid gap-4 border-y border-line py-5 sm:grid-cols-3">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      </div>
      <div className="sm:col-span-2">
        <Skeleton className="mb-3 h-7 w-32" />
        <div className="space-y-2">
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      </div>
    </div>
  );
}

export function FilterBarSkeleton() {
  return (
    <div
      className="mb-8 rounded-card border border-line bg-orbit p-4"
      aria-hidden="true"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <Skeleton className="h-16 flex-1" />
        <Skeleton className="hidden h-16 w-48 md:block" />
      </div>
      <Skeleton className="mt-4 h-9 w-full md:w-64" />
    </div>
  );
}
