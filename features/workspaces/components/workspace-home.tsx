"use client";

import Link from "next/link";
import { ArrowLeft, House, FileText, Globe, Plus, Shapes } from "lucide-react";
import { AiWidget } from "./ai-widget";
import { useWorkspace } from "./workspace-context";

export function BackToWork() {
  const { home } = useWorkspace();
  return (
    <Link href={home} className="flex items-center gap-1 text-[#afb2b3] hover:text-white">
      <ArrowLeft size={14} /> Back to work
    </Link>
  );
}

export function WorkspaceHome({ children }: { children: React.ReactNode }) {
  const { active, missing } = useWorkspace();
  if (missing) {
    return (
      <div className="m-auto text-center">
        <p className="mb-3">This workspace is unavailable.</p>
        <Link href="/workspaces" className="text-sky-400">Back to work</Link>
      </div>
    );
  }

  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-[#252526] px-5 text-[13px] font-medium">
        <House size={16} className="text-[#afb2b3]" /> Home
        {active && <span className="truncate text-zinc-400">/ {active.name}</span>}
        <button disabled className="ml-auto hidden items-center gap-1.5 rounded-md border border-[#36393a] bg-[#1f2021] px-2 py-1 sm:flex">
          <Shapes size={16} /> Manage widgets
        </button>
      </header>
      <div key={active?.id} className="flex-1 overflow-y-auto px-5">
        <div className="mx-auto max-w-[750px] py-10">
          {children}
          {!active && (
            <p className="mt-3 text-center text-zinc-400">Open the menu next to your name and choose “Create workspace” to get started.</p>
          )}
          <div className="mt-8"><AiWidget /></div>
          <section className="mt-10">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-[#afb2b3]">Quicklinks</h2>
              <button disabled className="flex items-center gap-1 rounded-md border border-[#36393a] bg-[#1f2021] px-2 text-[13px]"><Plus size={13} /> Add quick link</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {["Plane Changelog", "Plane Docs", "Plane Blogs"].map((title) => (
                <div key={title} className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#1f2021] p-3 text-[13px]">
                  {title === "Plane Docs" ? <FileText size={16} /> : <Globe size={16} />}
                  {title}
                </div>
              ))}
            </div>
          </section>
          {active && (
            <section className="mt-10">
              <h2 className="mb-3 truncate font-semibold">Recents · {active.name}</h2>
              <div className="rounded-lg border border-white/10 py-14 text-center text-zinc-400">No recent items</div>
            </section>

          )}
        </div>
      </div>
    </>
  );
}
