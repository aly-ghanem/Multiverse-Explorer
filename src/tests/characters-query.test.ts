import { describe, expect, it } from "vitest";

import { getCharacters } from "@/lib/api/rickAndMorty";
import { charactersInfiniteQueryOptions } from "@/lib/query/characters";

describe("character REST queries", () => {
  it("treats a filtered 404 as an empty page instead of an error", async () => {
    const page = await getCharacters({ name: "no-results" });

    expect(page.info.count).toBe(0);
    expect(page.results).toEqual([]);
  });

  it("sends a single species to REST and keeps that result set", async () => {
    const page = await charactersInfiniteQueryOptions({
      species: "Human",
    }).queryFn({ pageParam: 1 });

    expect(page.results).toHaveLength(1);
    expect(page.results[0]?.species).toBe("Human");
  });

  it("does not send joined species to REST and filters the page client-side", async () => {
    const page = await charactersInfiniteQueryOptions({
      name: "mixed-species",
      species: "Human,Alien",
    }).queryFn({ pageParam: 1 });

    expect(page.results.map((character) => character.species)).toEqual([
      "Human",
      "Alien",
    ]);
  });

  it("reads the next page from the REST pagination cursor", async () => {
    const options = charactersInfiniteQueryOptions({ name: "paged" });
    const pageOne = await options.queryFn({ pageParam: 1 });

    expect(pageOne.results[0]?.name).toBe("Rick Sanchez");
    expect(options.getNextPageParam(pageOne)).toBe(2);

    const pageTwo = await options.queryFn({ pageParam: 2 });
    expect(pageTwo.results[0]?.name).toBe("Birdperson");
    expect(options.getNextPageParam(pageTwo)).toBeUndefined();
  });
});
