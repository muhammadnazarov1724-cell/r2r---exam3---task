"use client";

import { useState } from "react";

import {
  Tag,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

import type { Label } from "../schema";

import {
  LabelDialog,
  type DialogMode,
} from "./label-dialog";

type Props = {
  labels: Label[];
  slug: string;
  projectId: string;
};

export function ProjectLabels({
  labels,
  slug,
  projectId,
}: Props) {

  const [mode, setMode] =
    useState<DialogMode | null>(null);

  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-white/10 px-5">

        <Tag size={16} />

        <h1 className="text-sm font-medium">
          Labels
        </h1>

      </header>

      <div className="flex-1 overflow-y-auto px-5">

        <section className="mx-auto max-w-[820px] py-10">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-lg font-semibold">
                Project labels
              </h2>

              <p className="mt-1 text-sm text-zinc-400">
                Organize your work items with labels
              </p>
            </div>

            <button
              onClick={() => setMode({ kind: "add" })}
              className="flex cursor-pointer items-center gap-2 rounded-md bg-sky-400 px-3 py-2 text-sm font-medium text-black hover:bg-sky-300"
            >
              <Plus size={16} />
              Add label
            </button>

          </div>

          <div className="overflow-hidden rounded-lg border border-white/10">

            {labels.length === 0 ? (

              <div className="flex flex-col items-center gap-3 py-16">

                <Tag
                  size={40}
                  className="text-zinc-500"
                />

                <h3 className="font-medium">
                  No labels yet
                </h3>

                <p className="text-sm text-zinc-400">
                  Create your first label
                </p>

              </div>

            ) : (

              labels.map((label) => (

                <div
                  key={label.id}
                  className="flex items-center gap-3 border-b border-white/10 px-5 py-4 last:border-0 hover:bg-white/5"
                >

                  <span
                    className="size-3 shrink-0 rounded-full"
                    style={{
                      backgroundColor: label.color,
                    }}
                  />

                  <p className="truncate text-sm">
                    {label.name}
                  </p>

                  <span className="ml-auto hidden text-xs text-zinc-400 sm:block">
                    {label.color}
                  </span>

                  <button
                    aria-label="Edit label"
                    onClick={() =>
                      setMode({
                        kind: "edit",
                        label,
                      })
                    }
                    className="cursor-pointer rounded-md p-2 text-zinc-400 hover:bg-white/10 hover:text-white max-sm:ml-auto"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    aria-label="Delete label"
                    onClick={() =>
                      setMode({
                        kind: "remove",
                        label,
                      })
                    }
                    className="cursor-pointer rounded-md p-2 text-zinc-400 hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>

              ))

            )}

          </div>

        </section>

      </div>

      {mode && (
        <LabelDialog
          slug={slug}
          projectId={projectId}
          mode={mode}
          close={() => setMode(null)}
        />
      )}
    </>
  );
}