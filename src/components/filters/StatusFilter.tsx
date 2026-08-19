"use client";

import { Chip } from "@/components/ui/Chip";
import { useCharacterFilters } from "@/hooks/useCharacterFilters";
import { CHARACTER_STATUSES } from "@/lib/utils/queryString";

export function StatusFilter() {
  const { filters, setFilter } = useCharacterFilters();

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 font-sans text-[12px] leading-4 font-medium tracking-[0.04em] text-nebula uppercase">
        Status
      </legend>
      <div className="flex flex-wrap gap-2">
        <Chip
          label="All"
          selected={!filters.status}
          onClick={() => setFilter("status", undefined)}
        />
        {CHARACTER_STATUSES.map((status) => (
          <Chip
            key={status}
            label={status}
            selected={filters.status === status}
            onClick={() => setFilter("status", status)}
          />
        ))}
      </div>
    </fieldset>
  );
}
