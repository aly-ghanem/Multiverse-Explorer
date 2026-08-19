"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown } from "lucide-react";
import { useId } from "react";

import { cn } from "@/lib/utils/cn";

export interface DropdownOption {
  value: string;
  label: string;
}

interface MultiDropdownProps {
  label: string;
  options: DropdownOption[];
  placeholder?: string;
  description?: string;
  defaultOpen?: boolean;
  value?: string[];
  onChange: (value: string[]) => void;
}

const triggerClassName =
  "flex min-h-9 w-full items-center justify-between gap-3 rounded-control border border-line bg-orbit px-3 py-2 font-sans text-[13px] leading-4 font-semibold tracking-[0.01em] text-signal transition-[background-color,border-color] duration-[var(--motion-snap)] ease-[var(--ease-snap)] hover:bg-orbit-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal data-[state=open]:border-portal/40 data-[state=open]:bg-orbit-elevated";

const panelClassName =
  "dropdown-panel z-[60] overflow-hidden rounded-panel border border-line bg-orbit-elevated p-1 shadow-[var(--shadow-dropdown)]";

const itemClassName =
  "flex cursor-pointer items-center justify-between gap-3 rounded-control px-2.5 py-2 font-sans text-[13px] leading-4 text-signal outline-none select-none hover:bg-portal/15 data-[highlighted]:outline-2 data-[highlighted]:outline-offset-0 data-[highlighted]:outline-portal data-[state=checked]:text-signal";

const captionClassName =
  "mb-1.5 block font-sans text-[12px] leading-4 font-medium tracking-[0.04em] text-nebula uppercase";

function TriggerChevron() {
  return (
    <ChevronDown
      aria-hidden="true"
      className="size-4 text-nebula transition-transform duration-[var(--motion-snap)] ease-[var(--ease-snap)] group-data-[state=open]:rotate-180"
    />
  );
}

export function MultiDropdown({
  label,
  options,
  placeholder = "Select",
  description,
  value = [],
  onChange,
  defaultOpen = false,
}: MultiDropdownProps) {
  const captionId = useId();
  const descriptionId = useId();
  const triggerTextId = useId();
  const countId = useId();
  const selected = new Set(value);
  const labelledBy =
    selected.size > 0
      ? `${captionId} ${triggerTextId} ${countId}`
      : `${captionId} ${triggerTextId}`;

  return (
    <div className="min-w-[12rem]">
      <span id={captionId} className={captionClassName}>
        {label}
      </span>
      {description ? (
        <p id={descriptionId} className="sr-only">
          {description}
        </p>
      ) : null}
      {/*
        Non-modal so an open Drawer/Modal keeps its own scroll lock and
        pointer-events trap; stacking a second one dismisses the overlay.
      */}
      <DropdownMenu.Root defaultOpen={defaultOpen} modal={false}>
        <DropdownMenu.Trigger
          className={cn("group", triggerClassName)}
          aria-labelledby={labelledBy}
          aria-describedby={description ? descriptionId : undefined}
        >
          <span className="flex min-w-0 items-center gap-2">
            <span id={triggerTextId} className="truncate text-left">
              {placeholder}
            </span>
            {selected.size > 0 ? (
              <span
                id={countId}
                className="inline-flex h-5 min-w-5 items-center justify-center rounded-pill bg-portal/20 px-1.5 font-mono text-[12px] leading-[18px] text-portal"
              >
                {selected.size}
              </span>
            ) : null}
          </span>
          <TriggerChevron />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={8}
            collisionPadding={12}
            className={cn(
              panelClassName,
              "max-h-[min(20rem,var(--radix-dropdown-menu-content-available-height))] min-w-[16rem] overflow-y-auto",
            )}
          >
            {options.map((option) => (
              <DropdownMenu.CheckboxItem
                key={option.value}
                checked={selected.has(option.value)}
                className={itemClassName}
                onSelect={(event) => event.preventDefault()}
                onCheckedChange={(checked) => {
                  const next = new Set(selected);
                  if (checked) {
                    next.add(option.value);
                  } else {
                    next.delete(option.value);
                  }
                  onChange([...next]);
                }}
              >
                {option.label}
                <DropdownMenu.ItemIndicator>
                  <Check className="size-3.5 text-portal" aria-hidden="true" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.CheckboxItem>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}
