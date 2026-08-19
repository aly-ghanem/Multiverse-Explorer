"use client";

import { useState } from "react";

import { StatusBadge } from "@/components/character/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Drawer } from "@/components/ui/Drawer";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Tooltip, TooltipProvider } from "@/components/ui/Tooltip";

const speciesOptions = [
  { value: "Human", label: "Human" },
  { value: "Alien", label: "Alien" },
  { value: "Robot", label: "Robot" },
  { value: "Humanoid", label: "Humanoid" },
];

export default function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [species, setSpecies] = useState<string[]>(["Human", "Alien"]);
  const [status, setStatus] = useState<string | undefined>("Alive");

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="font-sans text-[12px] leading-4 font-medium tracking-[0.04em] text-portal uppercase">
          Internal // citadel design file
        </p>
        <h1 className="mt-2 font-display text-[40px] leading-12 font-bold tracking-[-0.03em] text-signal">
          Design system
        </h1>
        <p className="mt-3 max-w-2xl font-sans text-[15px] leading-6 text-nebula">
          Isolated primitive review surface. Not linked in product navigation.
        </p>
      </header>

      <section className="mb-10 space-y-4">
        <h2 className="font-display text-2xl leading-8 font-semibold tracking-[-0.02em]">
          Buttons
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button>Default</Button>
          <Button preview="hover">Hover</Button>
          <Button preview="active">Active</Button>
          <Button preview="disabled">Disabled</Button>
          <Button preview="loading">Loading</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
      </section>

      <section className="mb-10 space-y-4">
        <h2 className="font-display text-2xl leading-8 font-semibold tracking-[-0.02em]">
          Inputs
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Input label="Default" placeholder="Search by name…" />
          <Input label="Focus" preview="focus" defaultValue="Rick" />
          <Input label="Error" preview="error" defaultValue="" />
        </div>
      </section>

      <section className="mb-10 space-y-4">
        <h2 className="font-display text-2xl leading-8 font-semibold tracking-[-0.02em]">
          Dropdowns
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Dropdown
            label="Closed"
            placeholder="All statuses"
            options={[
              { value: "Alive", label: "Alive" },
              { value: "Dead", label: "Dead" },
              { value: "unknown", label: "unknown" },
            ]}
            value={status}
            onChange={setStatus}
          />
          <Dropdown
            label="Open"
            placeholder="All statuses"
            defaultOpen
            options={[
              { value: "Alive", label: "Alive" },
              { value: "Dead", label: "Dead" },
              { value: "unknown", label: "unknown" },
            ]}
            value={status}
            onChange={setStatus}
          />
          <Dropdown
            label="Species"
            multiple
            placeholder="All species"
            defaultOpen
            options={speciesOptions}
            value={species}
            onChange={setSpecies}
          />
        </div>
      </section>

      <section className="mb-10 space-y-4">
        <h2 className="font-display text-2xl leading-8 font-semibold tracking-[-0.02em]">
          Status, chips, tooltip
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status="Alive" />
          <StatusBadge status="Dead" />
          <StatusBadge status="unknown" />
          <Chip label="Filter tag" />
          <Chip label="Selected" selected />
          <TooltipProvider>
            <Tooltip content="Portal-lime focus, not browser blue">
              <Button variant="secondary">Hover me</Button>
            </Tooltip>
          </TooltipProvider>
        </div>
      </section>

      <section className="mb-10 space-y-4">
        <h2 className="font-display text-2xl leading-8 font-semibold tracking-[-0.02em]">
          Overlay
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setModalOpen(true)}>Open modal</Button>
          <Drawer
            title="Filters"
            trigger={<Button variant="secondary">Open drawer</Button>}
          >
            <p className="font-sans text-[15px] leading-6 text-nebula">
              Mobile filter sheet with a drag handle and elevated overlay
              surface.
            </p>
          </Drawer>
        </div>
      </section>

      <Modal
        title="Character details"
        open={modalOpen}
        onOpenChange={setModalOpen}
      >
        <div className="p-8 pr-16">
          <h2 className="font-display text-2xl leading-8 font-semibold tracking-[-0.02em]">
            Dimensional aperture
          </h2>
          <p className="mt-3 font-sans text-[15px] leading-6 text-nebula">
            Blurred Void tint behind a spring-settled overlay. Close uses a 36px
            control, not a bare ×.
          </p>
        </div>
      </Modal>
    </main>
  );
}
