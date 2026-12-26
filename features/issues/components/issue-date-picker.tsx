"use client";

import { useState } from "react";

import * as Popover from "@radix-ui/react-popover";

import { DayPicker } from "react-day-picker";

import { format, parseISO } from "date-fns";

import { ChevronDown } from "lucide-react";

import "react-day-picker/style.css";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  minDate?: string;
};

export function IssueDatePicker({
  value,
  onChange,
  placeholder,
  minDate,
}: Props) {
  const [open, setOpen] = useState(false);

  const selected = value
    ? parseISO(value)
    : undefined;

  return (
    <Popover.Root
      open={open}
      onOpenChange={setOpen}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={placeholder}
          className={`group flex h-8 w-full cursor-pointer items-center justify-between rounded-md px-2 text-[13px] transition-colors hover:bg-[#292929] ${
            open ? "bg-[#292929]" : ""
          }`}
        >
          <span
            className={
              selected
                ? "text-zinc-200"
                : "text-zinc-400"
            }
          >
            {selected
              ? format(selected, "MMM dd, yyyy")
              : placeholder}
          </span>

          <ChevronDown
            size={14}
            className={`text-zinc-400 ${
              open
                ? "opacity-100"
                : "opacity-0 group-hover:opacity-100"
            }`}
          />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          collisionPadding={12}
          onKeyDown={(event) =>
            event.stopPropagation()
          }
          className="issue-calendar z-[100] max-h-[var(--radix-popover-content-available-height)] overflow-auto rounded-xl border border-white/10 bg-[#202122] p-4 text-zinc-200 shadow-2xl outline-none"
        >
          <DayPicker
            mode="single"
            selected={selected}
            defaultMonth={selected}
            captionLayout="dropdown"
            startMonth={new Date(2000, 0)}
            endMonth={new Date(2100, 11)}
            disabled={
              minDate
                ? { before: parseISO(minDate) }
                : undefined
            }
            onSelect={(date) => {
              onChange(
                date
                  ? format(date, "yyyy-MM-dd")
                  : ""
              );

              setOpen(false);
            }}
          />

          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="text-xs text-zinc-400 hover:text-white"
            >
              Clear
            </button>

            <button
              type="button"
              disabled={
                !!minDate &&
                format(new Date(), "yyyy-MM-dd") < minDate
              }
              onClick={() => {
                onChange(
                  format(new Date(), "yyyy-MM-dd")
                );

                setOpen(false);
              }}
              className="text-xs text-sky-400 hover:text-sky-300 disabled:opacity-40"
            >
              Today
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}