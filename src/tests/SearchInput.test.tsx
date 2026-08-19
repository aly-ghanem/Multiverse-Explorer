import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const filters = vi.hoisted(() => ({
  name: undefined as string | undefined,
  setFilter: vi.fn(),
}));

vi.mock("@/hooks/useCharacterFilters", () => ({
  useCharacterFilters: () => ({
    filters: {
      name: filters.name,
      status: undefined,
      species: undefined,
      page: 1,
    },
    queryFilters: filters.name ? { name: filters.name } : {},
    setFilter: filters.setFilter,
    clearFilters: vi.fn(),
    hasActiveFilters: Boolean(filters.name),
  }),
}));

vi.mock("@/hooks/useCharacters", () => ({
  useCharacters: () => ({
    isFetching: false,
    isFetchingNextPage: false,
  }),
}));

import { SearchInput } from "@/components/filters/SearchInput";

describe("SearchInput URL synchronization", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    filters.name = undefined;
    filters.setFilter.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("does not overwrite in-progress typing when a pending URL update arrives", () => {
    const { rerender } = render(<SearchInput />);
    const input = screen.getByRole("searchbox", { name: "Search" });

    fireEvent.change(input, { target: { value: "r" } });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(filters.setFilter).toHaveBeenCalledWith("name", "r");

    fireEvent.change(input, { target: { value: "ri" } });
    filters.name = "r";
    rerender(<SearchInput />);

    expect(screen.getByRole("searchbox", { name: "Search" })).toHaveValue("ri");
  });

  it("syncs from external URL changes such as Back", () => {
    filters.name = "rick";
    const { rerender } = render(<SearchInput />);

    expect(screen.getByRole("searchbox", { name: "Search" })).toHaveValue(
      "rick",
    );

    filters.name = undefined;
    rerender(<SearchInput />);

    expect(screen.getByRole("searchbox", { name: "Search" })).toHaveValue("");
  });
});
