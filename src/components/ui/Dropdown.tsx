"use client";

import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { useId } from "react";

import { cn } from "@/lib/utils/cn";

import { MultiDropdown, type DropdownOption } from "./MultiDropdown";

export type { DropdownOption };

interface DropdownBaseProps {
  label: string;
  options: DropdownOption[];
  placeholder?: string;
  defaultOpen?: boolean;
}

interface SingleDropdownProps extends DropdownBaseProps {
  multiple?: false;
  value?: string;
  onChange: (value: string | undefined) => void;
}

interface MultiDropdownFieldProps extends DropdownBaseProps {
  multiple: true;
  value?: string[];
  onChange: (value: string[]) => void;
}

export type DropdownProps = SingleDropdownProps | MultiDropdownFieldProps;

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

function SingleDropdown({
  label,
  options,
  placeholder = "Select",
  value,
  onChange,
  defaultOpen = false,
}: SingleDropdownProps) {
  const captionId = useId();

  return (
    <div className="min-w-[12rem]">
      <span id={captionId} className={captionClassName}>
        {label}
      </span>
      <Select.Root
        value={value ?? ""}
        defaultOpen={defaultOpen}
        onValueChange={(next) => onChange(next || undefined)}
      >
        <Select.Trigger
          className={cn("group", triggerClassName)}
          aria-labelledby={captionId}
        >
          <Select.Value placeholder={placeholder} />
          <Select.Icon asChild>
            <TriggerChevron />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content
            position="popper"
            sideOffset={8}
            className={cn(
              panelClassName,
              "w-[var(--radix-select-trigger-width)] min-w-[var(--radix-select-trigger-width)]",
            )}
          >
            <Select.Viewport>
              {options.map((option) => (
                <Select.Item
                  key={option.value}
                  value={option.value}
                  className={itemClassName}
                >
                  <Select.ItemText>{option.label}</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check
                      className="size-3.5 text-portal"
                      aria-hidden="true"
                    />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}

export function Dropdown(props: DropdownProps) {
  if (props.multiple) {
    return <MultiDropdown {...props} />;
  }

  return <SingleDropdown {...props} />;
}
