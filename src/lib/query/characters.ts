import type { InfiniteData } from "@tanstack/react-query";

import {
  getCharacters,
  type GetCharactersParams,
} from "@/lib/api/rickAndMorty";
import type { PaginatedResponse } from "@/lib/types/api";
import type { Character } from "@/lib/types/character";

export type CharacterFilters = Pick<
  GetCharactersParams,
  "name" | "status" | "species"
>;

export function charactersQueryKey(filters: CharacterFilters = {}) {
  return ["characters", filters] as const;
}

export type CharactersInfiniteData = InfiniteData<
  PaginatedResponse<Character>,
  number
>;

function getNextPageParam(
  lastPage: PaginatedResponse<Character>,
): number | undefined {
  if (!lastPage.info.next) {
    return undefined;
  }

  const page = new URL(lastPage.info.next).searchParams.get("page");
  return page ? Number(page) : undefined;
}

export function selectedSpecies(species?: string): string[] {
  return species
    ? [
        ...new Set(
          species
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
        ),
      ].sort((a, b) => a.localeCompare(b))
    : [];
}

export function charactersInfiniteQueryOptions(filters: CharacterFilters = {}) {
  const speciesValues = selectedSpecies(filters.species);

  return {
    queryKey: charactersQueryKey(filters),
    // The searchable, paginated grid intentionally remains on REST. GraphQL
    // is scoped to the detail view where one field-selected request replaces
    // the former character + episode REST round-trips.
    //
    // REST `/character` accepts a single `species` string. One selection is
    // sent to the API; multiple selections cannot be expressed as an OR, so
    // they are matched client-side on each page instead of sending a joined
    // value the API would treat as one species name.
    queryFn: async ({ pageParam }: { pageParam: number }) => {
      const page = await getCharacters({
        page: pageParam,
        name: filters.name,
        status: filters.status,
        species: speciesValues.length === 1 ? speciesValues[0] : undefined,
      });

      if (speciesValues.length <= 1) {
        return page;
      }

      return {
        ...page,
        results: page.results.filter((character) =>
          speciesValues.includes(character.species),
        ),
      };
    },
    initialPageParam: 1,
    getNextPageParam,
  };
}
