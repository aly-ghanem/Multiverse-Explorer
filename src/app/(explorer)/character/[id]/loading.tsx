import Link from "next/link";

import { CharacterDetailSkeleton } from "@/components/ui/Skeleton";

export default function CharacterLoading() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex font-sans text-[13px] leading-4 font-semibold tracking-[0.01em] text-nebula transition-colors duration-[var(--motion-snap)] ease-[var(--ease-snap)] hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal"
      >
        ← Back to characters
      </Link>
      <p
        aria-hidden="true"
        className="mb-4 font-mono text-[12px] leading-[18px] tracking-[0.04em] text-portal uppercase"
      >
        Resolving subject file — pulling one citizen out of the drift.
      </p>
      <CharacterDetailSkeleton />
      <span className="sr-only" role="status">
        Materializing this character&apos;s file.
      </span>
    </main>
  );
}
