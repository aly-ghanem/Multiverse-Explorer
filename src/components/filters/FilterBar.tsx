"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { useCharacterFilters } from "@/hooks/useCharacterFilters";

import { SearchInput } from "./SearchInput";
import { SpeciesFilter } from "./SpeciesFilter";
import { StatusFilter } from "./StatusFilter";

// Code-split: framer-motion + Radix Dialog are only needed once the mobile
// filter drawer is actually opened, not for the initial page render. The
// import() is only triggered once this component is actually rendered, so
// it must stay unmounted (not just CSS-hidden) until the trigger is tapped.
const Drawer = dynamic(() =>
  import("@/components/ui/Drawer").then((mod) => mod.Drawer),
);

export function FilterBar() {
  const { clearFilters, hasActiveFilters } = useCharacterFilters();
  const [drawerMounted, setDrawerMounted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <section aria-label="Character filters" className="mb-8">
      <div className="rounded-card border border-line bg-orbit p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="min-w-0 flex-1">
            <SearchInput />
          </div>
          <div className="hidden min-w-[12rem] md:block">
            <SpeciesFilter />
          </div>
        </div>

        <div className="mt-4 hidden md:flex md:flex-row md:items-end md:justify-between md:gap-3">
          <StatusFilter />
          {hasActiveFilters ? (
            <Button variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          ) : null}
        </div>

        <div className="mt-4 md:hidden">
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => {
              setDrawerMounted(true);
              setDrawerOpen(true);
            }}
          >
            Filters
            {hasActiveFilters ? (
              <span className="rounded-pill bg-portal/20 px-1.5 font-mono text-[12px] leading-[18px] text-portal">
                On
              </span>
            ) : null}
          </Button>
          {drawerMounted ? (
            <Drawer
              title="Filters"
              open={drawerOpen}
              onOpenChange={setDrawerOpen}
            >
              <SpeciesFilter />
              <div className="mt-4">
                <StatusFilter />
              </div>
              {hasActiveFilters ? (
                <Button variant="ghost" className="mt-4" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : null}
            </Drawer>
          ) : null}
        </div>
      </div>
    </section>
  );
}
