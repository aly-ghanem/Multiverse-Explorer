import { beforeEach, describe, expect, it, vi } from "vitest";

const notFound = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("NOT_FOUND");
  }),
);

vi.mock("next/navigation", () => ({
  notFound,
}));

import { getCharacterDetail } from "@/lib/api/graphql/client";

describe("getCharacterDetail", () => {
  beforeEach(() => {
    notFound.mockClear();
  });

  it("calls notFound for a non-numeric character id", async () => {
    await expect(getCharacterDetail("abc")).rejects.toThrow("NOT_FOUND");
    expect(notFound).toHaveBeenCalledTimes(1);
  });

  it("calls notFound when GraphQL returns no character", async () => {
    await expect(getCharacterDetail("0")).rejects.toThrow("NOT_FOUND");
    expect(notFound).toHaveBeenCalledTimes(1);
  });

  it("returns the character when GraphQL resolves a record", async () => {
    const character = await getCharacterDetail("1");
    expect(character.name).toBe("Rick Sanchez");
    expect(notFound).not.toHaveBeenCalled();
  });
});
