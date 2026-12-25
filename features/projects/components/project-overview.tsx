"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  CalendarDays, ChartNoAxesCombined, ChevronRight, CircleUserRound,
  Ellipsis, Hash, Layers, Link2, PanelRight, Settings, SquareStack, Users,
} from "lucide-react";
import type { Project } from "../schema";

type Props = { slug: string; project: Project; lead?: string };
const item = "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-2 hover:bg-white/5";

export function ProjectOverview({ slug, project, lead }: Props) {
  const base = "/workspaces/" + encodeURIComponent(slug) + "/projects/" + encodeURIComponent(project.id);
  const [properties, setProperties] = useState(true);
  const [copyLabel, setCopyLabel] = useState("Copy link");
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyLabel("Link copied");
    } catch {
      setCopyLabel("Copy from address bar");
    }
  }

  return (
    <>
      <header className="relative flex h-12 shrink-0 items-center gap-2 border-b border-white/10 px-4 text-[13px]">
        <Link href={"/workspaces/" + encodeURIComponent(slug) + "/projects"} className="truncate text-zinc-400 hover:text-white">{project.name}</Link>
        <ChevronRight size={14} /><ChartNoAxesCombined size={15} /><h1 className="mr-auto font-medium">Overview</h1>
        <Link href={base + "/issues"} className="hidden items-center gap-2 rounded-md border border-white/10 bg-[#1f2021] px-2 py-1 hover:bg-white/10 sm:flex">
          <SquareStack size={14} /> Work items
        </Link>
        <button aria-label="Toggle properties" aria-expanded={properties} onClick={() => setProperties(!properties)}
          className="cursor-pointer rounded-md p-1.5 hover:bg-white/10 aria-expanded:bg-white/10"><PanelRight size={16} /></button>
        <div ref={menu} className="relative" onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }} onKeyDown={(event) => {
          if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); }
        }}>
          <button ref={trigger} aria-label="Project menu" aria-expanded={open}
            onClick={() => { setOpen(!open); setCopyLabel("Copy link"); }}
            className="cursor-pointer rounded-md p-1.5 hover:bg-white/10 aria-expanded:bg-white/10"><Ellipsis size={18} /></button>
          {open && (
            <nav aria-label="Project actions" className="absolute top-full right-0 z-20 mt-1 w-52 rounded-lg border border-white/10 bg-[#1f2021] p-1 shadow-2xl">
              <button className={item} onClick={copyLink}><Link2 size={15} /><span role="status">{copyLabel}</span></button>
              <Link className={item} href={base + "/issues"}><SquareStack size={15} /> Work items</Link>
              <Link className={item} href={base + "/settings/members"}><Users size={15} /> Members</Link>
              <Link className={item} href={base + "/settings"}><Settings size={15} /> Project settings</Link>
            </nav>
          )}
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row">
        <section className="min-w-0 flex-1 max-md:flex-none md:overflow-y-auto">
          <div className="h-36 bg-[url('/project-sky.svg')] bg-cover bg-center" />
          <div className="-mt-5 px-5 pb-8 sm:px-10">
            <span className="mb-6 grid size-10 place-items-center rounded-md bg-[#252627] font-semibold text-sky-300">{project.identifier[0]}</span>
            <span className="rounded bg-white/[.07] px-2 py-1 text-xs">{project.identifier}</span>
            <h2 className="mt-5 text-2xl font-semibold wrap-anywhere">{project.name}</h2>
            <div className="mt-4 text-[15px] whitespace-pre-wrap text-zinc-400 wrap-anywhere">
              {project.description || <Link href={base + "/settings#description"} className="hover:text-white">Click to add description</Link>}
            </div>
            <h3 className="mt-16 mb-4 font-medium">Work items</h3>
            <div className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-lg border border-white/10 p-6 text-center">
              <Layers size={54} strokeWidth={1} className="text-zinc-500" />
              <Link className="text-[13px] text-sky-400 hover:underline" href={base + "/issues"}>View work items</Link>
            </div>
          </div>
        </section>
        {properties && (
          <aside className="shrink-0 border-white/10 p-6 text-[13px] max-md:border-t md:w-64 md:overflow-y-auto md:border-l xl:w-80">
            <h2 className="mb-6 text-sm font-semibold">Properties</h2>
            <details open className="border-b border-white/10 pb-5">
              <summary className="cursor-pointer text-xs font-medium">Details</summary>
              <dl className="mt-5 grid grid-cols-[1fr_1fr] gap-4 text-zinc-400 [&_dd]:wrap-anywhere [&_dt]:flex [&_dt]:items-center [&_dt]:gap-2">
                <dt><CircleUserRound size={15} /> Lead</dt><dd>{lead ?? (project.lead_id ? "Unavailable" : "None")}</dd>
                <dt><CalendarDays size={15} /> Created</dt><dd>{project.created_at.slice(0,10)}</dd>
                <dt><Hash size={15} /> Project ID</dt><dd>{project.identifier}</dd>
              </dl>
            </details>
            <details open className="mt-5 border-b border-white/10 pb-4">
              <summary className="mb-3 cursor-pointer text-xs font-medium">In this project</summary>
              <Link href={base + "/issues"} className={item}><SquareStack size={15} /> Work items <ChevronRight className="ml-auto" size={14} /></Link>
            </details>
          </aside>
        )}
      </div>
    </>
  );
}
