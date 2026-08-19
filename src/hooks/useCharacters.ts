"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import {
  charactersInfiniteQueryOptions,
  type CharacterFilters,
  type CharactersInfiniteData,
} from "@/lib/query/characters";

export type { CharacterFilters, CharactersInfiniteData };

export function useCharacters(
  filters: CharacterFilters = {},
  initialData?: CharactersInfiniteData,
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useInfiniteQuery({
    ...charactersInfiniteQueryOptions(filters),
    initialData,
    enabled,
  });
}
