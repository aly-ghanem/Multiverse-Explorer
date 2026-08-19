import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { charactersQueryKey } from "@/lib/query/characters";

const navigation = vi.hoisted(() => ({
  pathname: "/",
  push: vi.fn(),
  searchParams: new URLSearchParams(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => ({ push: navigation.push }),
  useSearchParams: () => navigation.searchParams,
}));

import { useCharacterFilters } from "@/hooks/useCharacterFilters";

describe("useCharacterFilters", () => {
  beforeEach(() => {
    navigation.pathname = "/";
    navigation.push.mockReset();
    navigation.searchParams = new URLSearchParams();
  });

  it("updates name in the URL and produces its matching query key", () => {
    const { result } = renderHook(() => useCharacterFilters());

    act(() => result.current.setFilter("name", "rick"));

    expect(navigation.push).toHaveBeenCalledWith("/?name=rick", {
      scroll: false,
    });
    expect(charactersQueryKey({ name: "rick" })).toEqual([
      "characters",
      { name: "rick" },
    ]);
  });

  it("resets page to 1 whenever a filter changes", () => {
    navigation.searchParams = new URLSearchParams(
      "page=3&status=Dead&species=Human",
    );

    const { result } = renderHook(() => useCharacterFilters());

    act(() => result.current.setFilter("status", "Alive"));

    expect(navigation.push).toHaveBeenCalledWith(
      "/?status=Alive&species=Human",
      { scroll: false },
    );
  });

  it("reads initial filter state from the current URL", () => {
    navigation.searchParams = new URLSearchParams(
      "status=Dead&name=rick&page=2",
    );

    const { result } = renderHook(() => useCharacterFilters());

    expect(result.current.filters).toEqual({
      name: "rick",
      status: "Dead",
      species: undefined,
      page: 2,
    });
    expect(result.current.queryFilters).toEqual({
      name: "rick",
      status: "Dead",
    });
  });

  it("canonicalizes multi-species order in the URL and query key", () => {
    const { result } = renderHook(() => useCharacterFilters());

    act(() => result.current.setFilter("species", "Human,Alien"));

    expect(navigation.push).toHaveBeenCalledWith("/?species=Alien%2CHuman", {
      scroll: false,
    });
    expect(charactersQueryKey({ species: "Alien,Human" })).toEqual([
      "characters",
      { species: "Alien,Human" },
    ]);
  });
});
