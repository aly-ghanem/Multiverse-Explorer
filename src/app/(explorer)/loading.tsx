import {
  CharacterGridSkeleton,
  FilterBarSkeleton,
  Skeleton,
} from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8" aria-hidden="true">
        <Skeleton className="h-4 w-56 max-w-full" />
        <Skeleton className="mt-2 h-12 w-80 max-w-full" />
        <Skeleton className="mt-2 h-6 w-96 max-w-full" />
      </header>
      <p
        aria-hidden="true"
        className="mb-4 font-mono text-[12px] leading-[18px] tracking-[0.04em] text-portal uppercase"
      >
        Materializing citizens — cross-referencing every dimension we&apos;re
        licensed to scan.
      </p>
      <FilterBarSkeleton />
      <CharacterGridSkeleton />
      <span className="sr-only" role="status">
        Materializing character records from the multiverse index.
      </span>
    </main>
  );
}
