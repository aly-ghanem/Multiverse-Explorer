import { Suspense } from "react";

import { CharacterGridSection } from "@/components/character/CharacterGridSection";
import { FilterBar } from "@/components/filters/FilterBar";
import {
  CharacterGridSkeleton,
  FilterBarSkeleton,
} from "@/components/ui/Skeleton";
import { parseCharacterFilters } from "@/lib/utils/queryString";

interface HomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Home({ searchParams }: HomePageProps) {
  const rawParams = await searchParams;
  const filters = parseCharacterFilters(rawParams);

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <a
        href="#character-index"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-control focus:border focus:border-portal/50 focus:bg-portal focus:px-3 focus:py-2 focus:font-sans focus:text-[13px] focus:leading-4 focus:font-semibold focus:tracking-[0.01em] focus:text-portal-ink focus:outline-2 focus:outline-offset-2 focus:outline-portal"
      >
        Skip to characters
      </a>
      <header className="mb-8">
        <p className="font-mono text-[12px] leading-4 font-medium tracking-[0.08em] text-portal uppercase">
          Dimension C-137 // portal gun index
        </p>
        <h1 className="mt-2 font-display text-[40px] leading-12 font-semibold tracking-[-0.03em] text-signal">
          Multiverse Explorer
        </h1>
        <p className="mt-2 font-sans text-[15px] leading-6 text-nebula">
          Scan every citizen the Citadel still has on file.
        </p>
      </header>
      <Suspense fallback={<FilterBarSkeleton />}>
        <FilterBar />
      </Suspense>
      <div id="character-index">
        <Suspense
          key={`${filters.name ?? ""}|${filters.status ?? ""}|${filters.species ?? ""}`}
          fallback={<CharacterGridSkeleton />}
        >
          <CharacterGridSection filters={filters} />
        </Suspense>
      </div>
    </main>
  );
}
