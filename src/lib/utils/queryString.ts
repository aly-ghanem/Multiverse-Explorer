import type { CharacterFilters } from "@/lib/query/characters";
import type { CharacterStatus } from "@/lib/types/character";

export const CHARACTER_STATUSES = [
  "Alive",
  "Dead",
  "unknown",
] as const satisfies readonly CharacterStatus[];

export interface CharacterFilterState extends CharacterFilters {
  page: number;
}

export type CharacterFilterKey = keyof CharacterFilterState;

function firstValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

export function isCharacterStatus(
  value: string | undefined,
): value is CharacterStatus {
  return (
    value !== undefined &&
    (CHARACTER_STATUSES as readonly string[]).includes(value)
  );
}

/**
 * Canonicalizes comma-separated species so query keys stay stable regardless
 * of selection order. REST still receives at most one species value.
 */
export function normalizeSpeciesFilter(species?: string): string | undefined {
  if (!species) {
    return undefined;
  }

  const values = [
    ...new Set(
      species
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b));

  return values.length > 0 ? values.join(",") : undefined;
}

export function parseCharacterFilters(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
): CharacterFilterState {
  const read = (key: string): string | undefined => {
    if (input instanceof URLSearchParams) {
      return input.get(key) ?? undefined;
    }
    return firstValue(input[key]);
  };

  const name = read("name")?.trim() || undefined;
  const statusValue = read("status");
  const status = isCharacterStatus(statusValue) ? statusValue : undefined;
  const species = normalizeSpeciesFilter(read("species")?.trim());
  const pageValue = Number(read("page") ?? "1");
  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;

  return { name, status, species, page };
}

export function toCharacterQueryFilters(
  filters: CharacterFilterState | CharacterFilters,
): CharacterFilters {
  const species = normalizeSpeciesFilter(filters.species);

  return {
    ...(filters.name ? { name: filters.name } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(species ? { species } : {}),
  };
}

export function hasActiveCharacterFilters(
  filters: CharacterFilterState | CharacterFilters,
): boolean {
  return Boolean(filters.name || filters.status || filters.species);
}

/**
 * Builds the filter query string. `page` is omitted when it is 1 so the
 * default URL stays clean (`?name=rick` rather than `?name=rick&page=1`).
 */
export function serializeCharacterFilters(
  filters: CharacterFilterState,
): string {
  const params = new URLSearchParams();
  const species = normalizeSpeciesFilter(filters.species);

  if (filters.name) {
    params.set("name", filters.name);
  }
  if (filters.status) {
    params.set("status", filters.status);
  }
  if (species) {
    params.set("species", species);
  }
  if (filters.page > 1) {
    params.set("page", String(filters.page));
  }

  return params.toString();
}
