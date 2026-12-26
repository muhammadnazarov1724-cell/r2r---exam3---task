"use client";

import { useState } from "react";

import type { ReactNode } from "react";

import * as Popover from "@radix-ui/react-popover";

import {
  Check,
  ChevronDown,
  Search,
} from "lucide-react";

export type SelectItem = {
  id: string;
  name: string;
  icon?: ReactNode;
};

type Props = {
  items: SelectItem[];
  value: string | string[];
  onChange: (id: string) => void;
  placeholder: string;
  searchPlaceholder?: string;
  multiple?: boolean;
  searchable?: boolean;
  compact?: boolean;
};

export function IssueSelect({
  items,
  value,
  onChange,
  placeholder,
  searchPlaceholder = "Search...",
  multiple = false,
  searchable = true,
  compact = false,
}: Props) {
  const [open, setOpen] = useState(false);

  const [search, setSearch] = useState("");

  const selectedIds = Array.isArray(value)
    ? value
    : [value];

  const selectedItems = items.filter((item) =>
    selectedIds.includes(item.id)
  );

  const filteredItems = items.filter((item) =>
    item.name
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  function handleSelect(id: string) {
    onChange(id);

    if (!multiple) {
      setOpen(false);
      setSearch("");
    }
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);

        if (!next) {
          setSearch("");
        }
      }}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={placeholder}
          className={`group flex min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md text-left outline-none transition-colors hover:bg-[#292929] focus-visible:ring-1 focus-visible:ring-sky-500 ${
            compact
              ? "max-w-48 border border-white/10 bg-[#202020] px-2 py-1 text-xs"
              : "h-8 w-full px-2 text-[13px]"
          } ${
            open ? "bg-[#292929]" : ""
          }`}
        >
          {selectedItems.length > 0 ? (
            <div className="flex min-w-0 items-center gap-2">
              {selectedItems[0].icon}

              <span className="truncate text-zinc-200">
                {selectedItems[0].name}
              </span>

              {selectedItems.length > 1 && (
                <span className="shrink-0 rounded bg-white/10 px-1 text-[10px] text-zinc-300">
                  +{selectedItems.length - 1}
                </span>
              )}
            </div>
          ) : (
            <span className="truncate text-zinc-400">
              {placeholder}
            </span>
          )}

          <ChevronDown
            size={14}
            className={`shrink-0 text-zinc-400 transition ${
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
          side="bottom"
          sideOffset={4}
          collisionPadding={12}
          onKeyDown={(event) => {
            event.stopPropagation();

            if (
              event.key === "Enter" &&
              event.target instanceof HTMLInputElement
            ) {
              event.preventDefault();

              if (filteredItems.length > 0) {
                handleSelect(filteredItems[0].id);
              }
            }
          }}
          className="z-[100] w-[var(--radix-popover-trigger-width)] min-w-[218px] max-w-[calc(100vw-24px)] overflow-hidden rounded-lg border border-white/10 bg-[#202122] text-[13px] text-zinc-200 shadow-2xl outline-none"
        >
          {/* SEARCH */}

          {searchable && (
            <div className="flex items-center gap-2 border-b border-white/5 px-3 py-2.5">
              <Search
                size={15}
                className="shrink-0 text-zinc-400"
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder={searchPlaceholder}
                className="min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-zinc-500"
              />
            </div>
          )}

          {/* OPTIONS */}

          <div className="max-h-[min(240px,calc(var(--radix-popover-content-available-height)-44px))] overflow-y-auto p-1">
            {filteredItems.length === 0 && (
              <div className="px-3 py-5 text-center text-xs text-zinc-500">
                No results found
              </div>
            )}

            {filteredItems.map((item) => {
              const selected = selectedIds.includes(
                item.id
              );

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleSelect(item.id)}
                  className="flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 text-left transition-colors hover:bg-white/[0.07] focus-visible:bg-white/10 focus-visible:outline-none"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {item.icon}

                    <span className="truncate">
                      {item.name}
                    </span>
                  </div>

                  {selected && (
                    <Check
                      size={15}
                      className="shrink-0 text-zinc-300"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}