import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { CharacterGrid } from "@/components/character/CharacterGrid";
import {
  charactersInfiniteQueryOptions,
  type CharactersInfiniteData,
} from "@/lib/query/characters";
import { getQueryClient } from "@/lib/query/get-query-client";
import type { CharacterFilterState } from "@/lib/utils/queryString";
import {
  hasActiveCharacterFilters,
  toCharacterQueryFilters,
} from "@/lib/utils/queryString";

interface CharacterGridSectionProps {
  filters: CharacterFilterState;
}

/**
 * Isolates the awaited prefetch so the page shell (header, filters) renders
 * immediately. Keeping the await here means filter navigations suspend only
 * this subtree instead of unmounting the FilterBar and its open drawer.
 *
 * Prefetched pages are passed as `initialData` so the client grid SSR matches
 * hydration. HydrationBoundary alone is not enough: the explorer QueryClient
 * is a different instance from this server prefetch client.
 */
export async function CharacterGridSection({
  filters,
}: CharacterGridSectionProps) {
  const queryClient = getQueryClient();
  const queryFilters = toCharacterQueryFilters(filters);
  const queryOptions = charactersInfiniteQueryOptions(queryFilters);

  await queryClient.prefetchInfiniteQuery(queryOptions);

  const initialData = queryClient.getQueryData<CharactersInfiniteData>(
    queryOptions.queryKey,
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CharacterGrid
        queryFilters={queryFilters}
        hasActiveFilters={hasActiveCharacterFilters(filters)}
        initialData={initialData}
      />
    </HydrationBoundary>
  );
}
