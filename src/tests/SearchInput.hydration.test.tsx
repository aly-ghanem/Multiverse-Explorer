import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const filters = vi.hoisted(() => ({
  name: undefined as string | undefined,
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
    setFilter: vi.fn(),
    clearFilters: vi.fn(),
    hasActiveFilters: Boolean(filters.name),
  }),
}));

import { SearchInput } from "@/components/filters/SearchInput";

function renderSearch() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={client}>
      <SearchInput />
    </QueryClientProvider>,
  );
}

describe("SearchInput initial paint", () => {
  it("does not render the fetching spinner before the grid query has started", () => {
    renderSearch();

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(document.querySelector(".animate-spin")).toBeNull();
  });

  it("shows the spinner while typed value is ahead of the URL", () => {
    renderSearch();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search" }), {
      target: { value: "r" },
    });

    expect(screen.getByRole("status")).toHaveTextContent("Searching");
    expect(document.querySelector(".animate-spin")).not.toBeNull();
  });
});
