import { describe, expect, it } from "vitest";

import {
  isCharacterStatus,
  normalizeSpeciesFilter,
  parseCharacterFilters,
  serializeCharacterFilters,
  toCharacterQueryFilters,
} from "@/lib/utils/queryString";

describe("queryString filters", () => {
  it("accepts only documented character statuses", () => {
    expect(isCharacterStatus("Alive")).toBe(true);
    expect(isCharacterStatus("Ghost")).toBe(false);
    expect(parseCharacterFilters({ status: "Ghost" }).status).toBeUndefined();
  });

  it("canonicalizes species order for stable query keys", () => {
    expect(normalizeSpeciesFilter("Human,Alien")).toBe("Alien,Human");
    expect(normalizeSpeciesFilter(" Alien, Human,Alien ")).toBe("Alien,Human");

    const filters = parseCharacterFilters({
      species: "Human,Alien",
      name: "rick",
    });

    expect(filters.species).toBe("Alien,Human");
    expect(toCharacterQueryFilters(filters)).toEqual({
      name: "rick",
      species: "Alien,Human",
    });
    expect(serializeCharacterFilters(filters)).toBe(
      "name=rick&species=Alien%2CHuman",
    );
  });
});
