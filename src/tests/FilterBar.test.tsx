import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const filters = vi.hoisted(() => ({
  setFilter: vi.fn(),
  clearFilters: vi.fn(),
  value: {
    filters: {
      name: undefined,
      status: undefined,
      species: undefined,
      page: 1,
    },
    queryFilters: {},
    setFilter: vi.fn(),
    clearFilters: vi.fn(),
    hasActiveFilters: false,
  },
}));

vi.mock("@/hooks/useCharacterFilters", () => ({
  useCharacterFilters: () => ({
    ...filters.value,
    setFilter: filters.setFilter,
    clearFilters: filters.clearFilters,
  }),
}));

vi.mock("@/hooks/useCharacters", () => ({
  useCharacters: () => ({
    isFetching: false,
    isFetchingNextPage: false,
  }),
}));

import { FilterBar } from "@/components/filters/FilterBar";

describe("FilterBar", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    filters.setFilter.mockReset();
    filters.clearFilters.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("debounces a name update until the full 300ms window elapses", () => {
    render(<FilterBar />);
    const input = screen.getByRole("searchbox", { name: "Search" });

    fireEvent.change(input, { target: { value: "rick" } });

    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(filters.setFilter).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(filters.setFilter).toHaveBeenCalledTimes(1);
    expect(filters.setFilter).toHaveBeenCalledWith("name", "rick");
  });

  it("emits one update when rapid typing settles", () => {
    render(<FilterBar />);
    const input = screen.getByRole("searchbox", { name: "Search" });

    fireEvent.change(input, { target: { value: "r" } });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    fireEvent.change(input, { target: { value: "ri" } });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    fireEvent.change(input, { target: { value: "rick" } });

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(filters.setFilter).toHaveBeenCalledTimes(1);
    expect(filters.setFilter).toHaveBeenCalledWith("name", "rick");
  });
});
