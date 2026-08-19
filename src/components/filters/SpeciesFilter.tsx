"use client";

import {
  MultiDropdown,
  type DropdownOption,
} from "@/components/ui/MultiDropdown";
import { useCharacterFilters } from "@/hooks/useCharacterFilters";

const SPECIES_OPTIONS: DropdownOption[] = [
  { value: "Human", label: "Human" },
  { value: "Alien", label: "Alien" },
  { value: "Humanoid", label: "Humanoid" },
  { value: "Animal", label: "Animal" },
  { value: "Robot", label: "Robot" },
  { value: "Cronenberg", label: "Cronenberg" },
  { value: "Mythological Creature", label: "Mythological Creature" },
  { value: "Disease", label: "Disease" },
  { value: "unknown", label: "unknown" },
];

export function SpeciesFilter() {
  const { filters, setFilter } = useCharacterFilters();
  const selected = filters.species ? filters.species.split(",") : [];

  return (
    <MultiDropdown
      label="Species"
      placeholder="All species"
      description="The Citadel API accepts one species per request. Multiple selections are matched against each loaded page."
      options={SPECIES_OPTIONS}
      value={selected}
      onChange={(next) =>
        setFilter("species", next.length > 0 ? next.join(",") : undefined)
      }
    />
  );
}
