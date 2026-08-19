"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

import {
  hasActiveCharacterFilters,
  isCharacterStatus,
  normalizeSpeciesFilter,
  parseCharacterFilters,
  serializeCharacterFilters,
  toCharacterQueryFilters,
  type CharacterFilterKey,
  type CharacterFilterState,
} from "@/lib/utils/queryString";

export function useCharacterFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo(
    () => parseCharacterFilters(searchParams),
    [searchParams],
  );

  const queryFilters = useMemo(
    () => toCharacterQueryFilters(filters),
    [filters],
  );

  const setFilter = useCallback(
    (key: CharacterFilterKey, value: string | number | undefined) => {
      const next: CharacterFilterState = {
        name: filters.name,
        status: filters.status,
        species: filters.species,
        page: filters.page,
      };

      if (key === "page") {
        const page = typeof value === "number" ? value : Number(value ?? 1);
        next.page = Number.isFinite(page) && page > 0 ? page : 1;
      } else {
        const nextValue =
          typeof value === "string" && value.trim() ? value.trim() : undefined;

        if (key === "name") {
          next.name = nextValue;
        } else if (key === "status") {
          next.status = isCharacterStatus(nextValue) ? nextValue : undefined;
        } else if (key === "species") {
          next.species = normalizeSpeciesFilter(nextValue);
        }

        next.page = 1;
      }

      const query = serializeCharacterFilters(next);
      const href = query ? `${pathname}?${query}` : pathname;
      // push (not replace) so the back button steps through filter changes
      router.push(href, { scroll: false });
    },
    [filters, pathname, router],
  );

  const clearFilters = useCallback(() => {
    router.push(pathname, { scroll: false });
  }, [pathname, router]);

  return {
    filters,
    queryFilters,
    setFilter,
    clearFilters,
    hasActiveFilters: hasActiveCharacterFilters(filters),
  };
}
