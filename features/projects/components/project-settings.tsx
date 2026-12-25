"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Settings, Trash2 } from "lucide-react";
import {
  updateProjectSchema, type Project, type UpdateProjectInput,
  type UpdateProjectAction, type DeleteProjectAction,
} from "../schema";

type Props = {
  slug: string;
  project: Project;
  leads: { id: string; name: string }[];
  updateAction?: UpdateProjectAction;
  deleteAction?: DeleteProjectAction;
};

const field = "mt-2 block w-full rounded-md border border-white/10 bg-[#1f2021] px-3 py-2 text-sm outline-none focus:border-sky-400";
const danger = "rounded-md border border-red-400 px-3 py-1.5 text-red-300 enabled:cursor-pointer enabled:hover:bg-red-400/10 disabled:opacity-40";

export function ProjectSettings({ slug, project, leads, updateAction, deleteAction }: Props) {
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, setError, reset, formState: { isSubmitting, isDirty, errors } } =
    useForm<UpdateProjectInput>({
      resolver: zodResolver(updateProjectSchema),
      defaultValues: {
        name: project.name,
        description: project.description ?? "",
        lead_id: project.lead_id,
      },
    });
  const base = "/workspaces/" + encodeURIComponent(slug) + "/projects";

  async function save(values: UpdateProjectInput) {
    if (!updateAction) return;
    setSaved(false);
    try {
      const result = await updateAction(slug, project.id, values);
      if ("message" in result) return setError("root", { message: result.message });
      reset(values);
      setSaved(true);
    } catch {
      setError("root", { message: "Could not save changes. Try again." });
    }
  }

  const error = errors.root?.message ?? Object.values(errors)[0]?.message;
  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-white/10 px-4 text-[13px]">
        <Settings size={16} /> General
        <Link className="ml-auto flex items-center gap-1 text-zinc-400 hover:text-white" href={base + "/" + encodeURIComponent(project.id) + "/overview"}>
          <ArrowLeft size={14} /> Overview
        </Link>
      </header>
      <div className="flex-1 overflow-y-auto px-5">
        <section className="mx-auto max-w-[800px] pt-4 pb-10 text-[13px]">
          <div id="general" className="mb-8 flex h-44 items-end gap-4 rounded-lg bg-[linear-gradient(transparent,#101115e6),url('/project-sky.svg')] bg-cover bg-center p-5 sm:h-56">
            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-[#232425] text-xl text-sky-300">{project.identifier[0]}</span>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-semibold">{project.name}</h1>
              <span className="text-zinc-300">{project.identifier}</span>
            </div>
          </div>
          <form onSubmit={handleSubmit(save)} noValidate>
            <fieldset disabled={isSubmitting} className="grid min-w-0 gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">Project name<input className={field} maxLength={100} {...register("name")} /></label>
              <label className="sm:col-span-2">Description<textarea id="description" rows={4} className={field} {...register("description")} /></label>
              <label>Project ID<input className={field + " text-zinc-400"} readOnly value={project.identifier} /></label>
              <label id="lead">Project lead
                <select className={field} {...register("lead_id", { setValueAs: (v) => v || null })}>
                  <option value="">No lead</option>
                  {project.lead_id && !leads.some((l) => l.id === project.lead_id) &&
                    <option value={project.lead_id}>Current lead</option>}
                  {leads.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </label>
            </fieldset>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button disabled={!updateAction || isSubmitting || !isDirty} className="rounded-md bg-sky-400 px-3 py-2 font-medium text-black enabled:cursor-pointer disabled:bg-zinc-700 disabled:text-zinc-400">
                {isSubmitting ? "Saving…" : "Update project"}
              </button>
              <span className="ml-auto text-xs text-zinc-400 italic">Created on {project.created_at.slice(0, 10)}</span>
              {saved && !isDirty && <span role="status" className="text-emerald-400">Changes saved</span>}
              {error && <p role="alert" className="text-red-300">{error}</p>}
              {!updateAction && <p className="text-amber-300">Preview only. Connect the server actions to save changes.</p>}
            </div>
          </form>
          <DeleteProject slug={slug} project={project} deleteAction={deleteAction} busy={isSubmitting} />
        </section>
      </div>
    </>
  );
}

function DeleteProject({ slug, project, deleteAction, busy }: Pick<Props, "slug" | "project" | "deleteAction"> & { busy: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function remove() {
    if (!deleteAction || pending || code !== project.identifier) return;
    setPending(true);
    try {
      const result = await deleteAction(slug, project.id);
      if ("message" in result) setError(result.message);
      else window.location.replace("/workspaces/" + encodeURIComponent(slug) + "/projects");
    } catch {
      setError("Could not delete project. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div id="delete" className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#1f2021] p-4">
      <div>
        <h2 className="text-sm font-medium">Delete this project</h2>
        <p className="mt-1 text-xs text-zinc-400">Everyone will lose access to this project. This cannot be undone.</p>
      </div>
      <button disabled={busy} className={danger} onClick={() => {
        setCode("");
        setError("");
        dialog.current?.showModal();
      }}>Delete</button>
      <dialog ref={dialog} aria-labelledby="delete-title" onCancel={(e) => { if (pending) e.preventDefault(); }}
        className="m-auto w-[min(420px,92vw)] rounded-xl border border-white/10 bg-[#1e1f20] p-6 text-zinc-100 backdrop:bg-black/70">
        <h2 id="delete-title" className="flex items-center gap-2 text-base font-semibold"><Trash2 size={16} className="text-red-400" /> Delete project?</h2>
        <p className="my-4 wrap-anywhere">You are about to permanently delete <strong>{project.name}</strong>.</p>
        <label>Type <strong>{project.identifier}</strong> to confirm
          <input autoComplete="off" disabled={pending} className={field} value={code} onChange={(e) => setCode(e.target.value)} />
        </label>
        {error && <p className="mt-3 text-red-300" role="alert">{error}</p>}
        <div className="mt-6 flex justify-end gap-4">
          <button disabled={pending} className="cursor-pointer" onClick={() => dialog.current?.close()}>Cancel</button>
          <button disabled={!deleteAction || pending || code !== project.identifier} onClick={remove}
            className={danger + " enabled:bg-red-600 enabled:text-white enabled:hover:bg-red-700"}>
            {pending ? "Deleting…" : "Delete project"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
