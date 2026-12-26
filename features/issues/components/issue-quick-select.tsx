"use client";

import { useState, useTransition } from "react";

import * as Popover from "@radix-ui/react-popover";

import { Users, Tag, Search, Check, LoaderCircle } from "lucide-react";

import { MemberAvatar, LabelIcon } from "./issue-icons";

import { updateIssueRelation } from "../actions";

type Option = {
  id: string;
  name: string;
  color?: string;
};

type Props = {
  slug: string;

  projectId: string;

  issueId: string;

  type: "assignee" | "label";

  options: Option[];

  selectedIds: string[];
};

export function IssueQuickSelect({
  slug,
  projectId,
  issueId,
  type,
  options,
  selectedIds,
}: Props) {
  const [open, setOpen] = useState(false);

  const [search, setSearch] = useState("");

  const [error, setError] = useState("");

  const [pending, startTransition] = useTransition();

  const isMember = type === "assignee";

  const selectedItems = options.filter((item) => selectedIds.includes(item.id));

  const filteredItems = options.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  function handleToggle(id: string) {
    if (pending) return;

    setError("");

    const isSelected = selectedIds.includes(id);

    startTransition(async () => {
      try {
        const result = await updateIssueRelation(
          slug,
          projectId,
          issueId,
          type,
          id,
          !isSelected,
        );

        if ("message" in result) {
          setError(result.message ?? "Не удалось сохранить изменения");
        }
      } catch {
        setError("Ошибка соединения");
      }
    });
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={(value) => {
        setOpen(value);

        if (!value) {
          setSearch("");
          setError("");
        }
      }}
    >
      {/* TRIGGER */}

      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={isMember ? "Select assignees" : "Select labels"}
          onClick={(event) => event.stopPropagation()}
          className={`flex min-h-6 min-w-6 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-md border border-white/10 bg-[#1f2021] px-1.5 py-1 text-xs text-zinc-300 transition hover:bg-[#303132] ${
            open ? "bg-[#303132]" : ""
          }`}
        >
          {/* LOADING */}

          {pending ? (
            <LoaderCircle size={14} className="animate-spin" />
          ) : selectedItems.length === 0 ? (
            isMember ? (
              <Users size={14} />
            ) : (
              <Tag size={14} />
            )
          ) : isMember ? (
            /* SELECTED MEMBERS */

            <div className="flex items-center -space-x-1">
              {selectedItems.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  title={item.name}
                  className="rounded-full ring-2 ring-[#1f2021]"
                >
                  <MemberAvatar name={item.name} />
                </div>
              ))}

              {selectedItems.length > 3 && (
                <span className="ml-2 text-xs text-zinc-400">
                  +{selectedItems.length - 3}
                </span>
              )}
            </div>
          ) : (
            /* SELECTED LABELS */

            <div className="flex items-center gap-1.5">
              <LabelIcon color={selectedItems[0].color ?? "#a1a1aa"} />

              <span className="max-w-28 truncate">{selectedItems[0].name}</span>

              {selectedItems.length > 1 && (
                <span className="rounded bg-white/10 px-1 text-[10px]">
                  +{selectedItems.length - 1}
                </span>
              )}
            </div>
          )}
        </button>
      </Popover.Trigger>

      {/* DROPDOWN */}

      <Popover.Portal>
        <Popover.Content
          align="end"
          side="bottom"
          sideOffset={5}
          collisionPadding={12}
          onClick={(event) => event.stopPropagation()}
          className={`z-[100] max-w-[calc(100vw-24px)] overflow-hidden rounded-lg border border-white/10 bg-[#1f2021] text-zinc-200 shadow-2xl outline-none ${
            isMember ? "w-[270px]" : "w-[210px]"
          }`}
        >
          {/* SEARCH */}

          <div className="flex items-center gap-2 border-b border-white/5 px-3 py-2.5">
            <Search size={16} className="shrink-0 text-zinc-400" />

            <input
              autoFocus
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={isMember ? "Search members..." : "Search labels..."}
              className="w-full bg-transparent text-[13px] text-zinc-200 outline-none placeholder:text-zinc-400"
            />
          </div>

          {/* OPTIONS */}

          <div className="max-h-60 overflow-y-auto p-1.5">
            {filteredItems.map((item) => {
              const selected = selectedIds.includes(item.id);

              return (
                <button
                  key={item.id}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  disabled={pending}
                  onClick={() => handleToggle(item.id)}
                  className="flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] transition hover:bg-white/[0.07] disabled:opacity-60"
                >
                  {/* CHECKBOX */}

                  <span
                    className={`flex size-3.5 shrink-0 items-center justify-center rounded-[3px] border ${
                      selected ? "border-sky-500 bg-sky-500" : "border-zinc-400"
                    }`}
                  >
                    {selected && (
                      <Check size={11} strokeWidth={3} className="text-black" />
                    )}
                  </span>

                  {/* MEMBER OR LABEL ICON */}

                  {isMember ? (
                    <MemberAvatar name={item.name} />
                  ) : (
                    <LabelIcon color={item.color ?? "#a1a1aa"} />
                  )}

                  {/* NAME */}

                  <span className="truncate">{item.name}</span>
                </button>
              );
            })}

            {/* EMPTY STATE */}

            {filteredItems.length === 0 && (
              <div className="px-3 py-5 text-center text-xs text-zinc-500">
                {isMember ? "No members found" : "No labels found"}
              </div>
            )}
          </div>

          {/* ERROR */}

          {error && (
            <div className="m-2 rounded-md bg-red-500/10 p-2 text-xs text-red-400">
              {error}
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
