"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { CharacterCardSkeleton } from "@/components/ui/Skeleton";
import { useCharacters, type CharacterFilters } from "@/hooks/useCharacters";
import type { CharactersInfiniteData } from "@/lib/query/characters";
import { prefetchPortalGate } from "@/lib/design/portal-transition";

import { CharacterCard } from "./CharacterCard";

function useInView() {
  const [inView, setInView] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const ref = useCallback((node: HTMLDivElement | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;

    if (!node) {
      setInView(false);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(node);
    observerRef.current = observer;
  }, []);

  return { ref, inView };
}

interface CharacterGridProps {
  queryFilters: CharacterFilters;
  hasActiveFilters: boolean;
  initialData?: CharactersInfiniteData;
}

export function CharacterGrid({
  queryFilters,
  hasActiveFilters,
  initialData,
}: CharacterGridProps) {
  const router = useRouter();
  const pathname = usePathname();
  const clearFilters = useCallback(() => {
    router.push(pathname, { scroll: false });
  }, [pathname, router]);
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPending,
    isError,
    refetch,
  } = useCharacters(queryFilters, initialData);
  const { ref: sentinelRef, inView } = useInView();

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView, isFetchingNextPage]);

  const prefetchPortal = useCallback(() => {
    prefetchPortalGate();
  }, []);

  useEffect(() => {
    prefetchPortalGate();
  }, []);

  const characters = data?.pages.flatMap((page) => page.results) ?? [];

  if (isPending) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }, (_, index) => (
          <CharacterCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <section
        className="rounded-card border border-dead/30 bg-dead-tint px-6 py-12 text-center"
        role="alert"
      >
        <p className="font-sans text-[12px] leading-4 font-medium tracking-[0.04em] text-dead uppercase">
          Signal lost
        </p>
        <h2 className="mt-2 font-display text-2xl leading-8 font-semibold tracking-[-0.02em] text-signal">
          The feed cut out mid-scan
        </h2>
        <p className="mx-auto mt-2 max-w-md font-sans text-[15px] leading-6 text-nebula">
          Something between here and the scanner array stopped talking. It
          usually works the second time.
        </p>
        <Button
          className="mt-5"
          onClick={() => {
            void refetch();
          }}
        >
          Retry scan
        </Button>
        <span className="sr-only">{error.message}</span>
      </section>
    );
  }

  if (characters.length === 0) {
    return (
      <section
        className="rounded-card border border-line bg-orbit px-6 py-16 text-center"
        role="status"
      >
        <div
          aria-hidden="true"
          className="mx-auto grid size-12 place-items-center rounded-pill border border-line bg-orbit-elevated font-mono text-[12px] leading-[18px] text-portal"
        >
          ∅
        </div>
        <h2 className="mt-4 font-display text-2xl leading-8 font-semibold tracking-[-0.02em] text-signal">
          No signal in this dimension
        </h2>
        <p className="mx-auto mt-2 max-w-md font-sans text-[15px] leading-6 text-nebula">
          The scanner swept this reality and came back empty. Try a broader
          name, status, or species.
        </p>
        <Button
          className="mt-5"
          onClick={clearFilters}
          disabled={!hasActiveFilters}
        >
          Clear filters
        </Button>
      </section>
    );
  }

  return (
    <div
      className="space-y-6"
      onPointerEnter={prefetchPortal}
      onFocusCapture={prefetchPortal}
    >
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {`${String(characters.length)} citizens in view${hasNextPage ? ", more available farther out" : ""}`}
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {characters.map((character, index) => (
          <CharacterCard
            key={character.id}
            character={character}
            index={index}
          />
        ))}
        {isFetchingNextPage
          ? Array.from({ length: 5 }, (_, index) => (
              <CharacterCardSkeleton key={`next-${index}`} />
            ))
          : null}
      </div>

      <div ref={sentinelRef} className="h-1 w-full" aria-hidden="true" />

      {hasNextPage ? (
        <div className="flex flex-col items-center gap-2">
          <Button
            variant="secondary"
            loading={isFetchingNextPage}
            onClick={() => {
              void fetchNextPage();
            }}
          >
            {isFetchingNextPage ? "Widening scan…" : "Scan further out"}
          </Button>
          <span className="sr-only" role="status">
            {isFetchingNextPage
              ? "Widening the scan radius for more citizens."
              : ""}
          </span>
        </div>
      ) : null}
    </div>
  );
}
