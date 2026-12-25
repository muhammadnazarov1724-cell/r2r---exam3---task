"use client";

import Link from "next/link";
import { useState } from "react";
import { BriefcaseBusiness, Search, Settings } from "lucide-react";
import { CreateProjectDialog, type ProjectFormProps } from "./create-project-dialog";
import { ProjectEmpty } from "./project-empty";
import type { Project } from "../schema";

type Props = ProjectFormProps & {
  projects?: Project[];
  query?: string;
  sort?: string;
};

const button = "cursor-pointer rounded-md bg-sky-400 px-3 py-1.5 font-medium text-black hover:bg-sky-300";

export function ProjectsView({ projects = [], query = "", sort, ...form }: Props) {
  const [open, setOpen] = useState(false);
  const visible = projects.filter((p) => (p.name + " " + p.identifier).toLowerCase().includes(query.trim().toLowerCase()));
  visible.sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : Date.parse(b.created_at) - Date.parse(a.created_at));
  const base = "/workspaces/" + encodeURIComponent(form.slug) + "/projects";

  return (
    <>
      <header className="flex shrink-0 flex-wrap items-center gap-2 border-b border-white/10 px-4 py-2 text-[13px]">
        <h1 className="mr-auto flex items-center gap-2 font-medium"><BriefcaseBusiness size={16} /> Projects</h1>
        <form key={[query, sort].join(":")} action={base} className="order-last flex w-full items-center gap-2 sm:order-none sm:w-auto">
          <label className="flex min-w-0 flex-1 items-center gap-1 text-zinc-400">
            <Search size={15} />
            <input type="search" name="q" aria-label="Search projects" placeholder="Search" defaultValue={query} className="w-full min-w-0 py-1 sm:w-24" />
          </label>
          <select name="sort" aria-label="Sort projects" defaultValue={sort} onChange={(e) => e.target.form?.requestSubmit()}
            className="rounded-md border border-white/10 bg-[#1f2021] p-1">
            <option value="created">Created date</option><option value="name">Name</option>
          </select>
          <button className="sr-only focus:not-sr-only">Search</button>
        </form>
        <button className={button} onClick={() => setOpen(true)}>Add Project</button>
      </header>
      <div className="flex flex-1 flex-col overflow-y-auto">
        {!projects.length && !query ? (
          <ProjectEmpty><button className={button} onClick={() => setOpen(true)}>Start your first project</button></ProjectEmpty>
        ) : !visible.length ? (
          <p className="m-auto text-zinc-400">No matching projects. <Link className="text-sky-400" href={base}>Clear filters</Link></p>
        ) : (
          <ul className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((p) => (
              <li key={p.id} className="relative min-w-0">
                <Link href={base + "/" + encodeURIComponent(p.id) + "/overview"} className="block rounded-lg border border-white/10 bg-[#1c1d1e] p-4 hover:border-sky-400/60">
                  <span className="flex items-center gap-2 text-xs text-zinc-400"><BriefcaseBusiness size={16} />{p.identifier}</span>
                  <h2 className="mt-3 truncate font-semibold">{p.name}</h2>
                  <p className="mt-1 truncate text-[13px] text-zinc-400">{p.description || "No description"}</p>
                </Link>
                <Link href={base + "/" + encodeURIComponent(p.id) + "/settings"}
                  aria-label={"Settings for " + p.name} title="Project settings"
                  className="absolute top-2 right-2 rounded-md p-2 text-zinc-400 hover:bg-white/10 hover:text-white">
                  <Settings size={16} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      {open && <CreateProjectDialog {...form} close={() => setOpen(false)} />}
    </>
  );
}
