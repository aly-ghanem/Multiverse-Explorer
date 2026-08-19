"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { Input } from "@/components/ui/Input";
import { useCharacterFilters } from "@/hooks/useCharacterFilters";
import { useCharacters } from "@/hooks/useCharacters";

const DEBOUNCE_MS = 300;

export function SearchInput() {
  const { filters, queryFilters, setFilter } = useCharacterFilters();
  // Read the grid query without owning a fetch. Starting a fetch here makes
  // `isFetching` true on the client while SSR still has fetchStatus "idle",
  // which hydrates an extra trailing spinner into Search.
  const { isFetching, isFetchingNextPage } = useCharacters(queryFilters, undefined, {
    enabled: false,
  });
  const urlName = filters.name ?? "";
  const [value, setValue] = useState(urlName);
  const [prevUrlName, setPrevUrlName] = useState(urlName);
  const [emittedName, setEmittedName] = useState<string | null>(null);

  if (urlName !== prevUrlName) {
    setPrevUrlName(urlName);

    if (emittedName === urlName) {
      setEmittedName(null);
    } else {
      setEmittedName(null);
      if (value !== urlName) {
        setValue(urlName);
      }
    }
  }

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const next = value.trim();
      if (next !== urlName) {
        setEmittedName(next);
        setFilter("name", next || undefined);
      }
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(handle);
  }, [setFilter, urlName, value]);

  const isDebouncing = value.trim() !== urlName;
  const showSpinner = isDebouncing || (isFetching && !isFetchingNextPage);

  return (
    <>
      <Input
        label="Search"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search by name…"
        autoComplete="off"
        trailing={
          showSpinner ? (
            <LoaderCircle
              className="size-4 animate-spin text-portal"
              aria-hidden="true"
            />
          ) : null
        }
      />
      {showSpinner ? (
        <span className="sr-only" role="status">
          Searching
        </span>
      ) : null}
    </>
  );
}
