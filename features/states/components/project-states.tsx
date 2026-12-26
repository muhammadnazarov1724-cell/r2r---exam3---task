"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Circle, CircleCheck, CircleDashed, CircleDot, CircleX, Pencil, Plus, Trash2, X } from "lucide-react";
import { groups, stateForm, type ProjectState, type StateAction, type StateInput } from "../schema";

const styles = {
  backlog: { icon: CircleDashed, color: "#a1a1aa" },
  unstarted: { icon: Circle, color: "#60a5fa" },
  started: { icon: CircleDot, color: "#fbbf24" },
  completed: { icon: CircleCheck, color: "#34d399" },
  cancelled: { icon: CircleX, color: "#f87171" },
};

type Props = {
  slug: string;
  project: { id: string; name: string };
  states?: ProjectState[];
  stateAction?: StateAction;
};

type Mode = { kind: "add"; group: ProjectState["group"] } |
  { kind: "edit" | "remove"; state: ProjectState };

const button = "flex cursor-pointer items-center gap-1 rounded-md bg-sky-400 px-3 py-2 font-medium text-black hover:bg-sky-300 disabled:cursor-default disabled:opacity-40";
const tool = "cursor-pointer rounded p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white";
const field = "mt-2 block w-full rounded-md border border-white/15 bg-[#141415] p-2 focus:border-sky-400";

export function ProjectStates({ slug, project, states, stateAction }: Props) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [notice, setNotice] = useState("");
  const base = "/workspaces/" + encodeURIComponent(slug) + "/projects/" + encodeURIComponent(project.id);

  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-white/10 px-4 text-[13px]">
        <CircleDot size={16} /> States
        <Link href={base + "/overview"} className="ml-auto text-zinc-400 hover:text-white">Overview</Link>
      </header>
      <div className="flex-1 overflow-y-auto px-5">
        <section className="mx-auto max-w-[820px] py-10 text-[13px]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-lg font-semibold">Work item states</h1>
              <p className="mt-1 truncate text-zinc-400">{project.name} · Group tasks by stage of work</p>
            </div>
            <button className={button} onClick={() => setMode({ kind: "add", group: "unstarted" })}><Plus size={16} /> Add state</button>
          </div>
          {!states && <p className="mb-4 text-amber-300">Preview only. Connect the project states API to load and save states.</p>}
          {notice && <p role="status" className="mb-4 text-emerald-400">{notice}</p>}
          {groups.map((group) => {
            const rows = states?.filter((s) => s.group === group).sort((a,b) => a.order - b.order) ?? [];
            const { icon: Icon, color } = styles[group];
            return (
              <section key={group} className="mb-4 divide-y divide-white/5 overflow-hidden rounded-lg border border-white/10">
                <div className="flex items-center gap-2 bg-white/5 px-4 py-2">
                  <Icon size={16} color={color} />
                  <h2 className="font-medium capitalize">{group}</h2>
                  <span className="text-xs text-zinc-400">{rows.length}</span>
                  <button aria-label={"Add state to " + group} className={tool + " ml-auto"} onClick={() => setMode({ kind: "add", group })}><Plus size={16} /></button>
                </div>
                {!rows.length && <p className="px-4 py-3 text-xs text-zinc-400">No states in this group</p>}
                {rows.map((state) => (
                  <div key={state.id} className="flex items-center gap-2 px-4 py-3">
                    <Icon color={state.color} size={15} />
                    <span className="mr-auto truncate">{state.name}</span>
                    {state.is_default && <span className="rounded bg-sky-400/10 px-2 py-0.5 text-xs text-sky-300">Default</span>}
                    <button className={tool} aria-label={"Edit " + state.name} onClick={() => setMode({ kind: "edit", state })}><Pencil size={14} /></button>
                    <button className={tool + " hover:text-red-300"} aria-label={"Delete " + state.name} onClick={() => setMode({ kind: "remove", state })}><Trash2 size={14} /></button>
                  </div>
                ))}
              </section>
            );
          })}
        </section>
      </div>
      {mode && <StateDialog mode={mode} states={states ?? []}
        saveAction={stateAction ? (data) => stateAction(slug, project.id, data) : undefined}
        close={(message = "") => { setMode(null); setNotice(message); }} />}
    </>
  );
}

function StateDialog({ mode, states, close, saveAction }: {
  mode: Mode;
  states: ProjectState[];
  close: (message?: string) => void;
  saveAction?: (data: StateInput) => ReturnType<StateAction>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const group = mode.kind === "add" ? mode.group : mode.state.group;
  const choices = states.filter((s) => mode.kind !== "remove" || s.id !== mode.state.id);
  const removing = mode.kind === "remove";
  const title = mode.kind === "add" ? "Add state" : removing ? "Delete state" : "Edit state";
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<StateInput>({
    resolver: zodResolver(stateForm),
    defaultValues: mode.kind === "add" ? {
      kind: "add", name: "", group, color: styles[group].color, is_default: false,
      order: Math.max(-1, ...states.filter((s) => s.group === group).map((s) => s.order)) + 1,
    } : removing ? {
      kind: "remove", id: mode.state.id, transfer_to_state_id: choices.find((s) => s.is_default)?.id ?? "",
    } : { ...mode.state, kind: "edit" },
  });
  useEffect(() => { ref.current?.showModal(); }, []);

  async function submit(data: StateInput) {
    if (!saveAction) return;
    try {
      const result = await saveAction(data);
      if ("message" in result) setError("root", { message: result.message });
      else close({ add: "State added", edit: "State updated", remove: "State deleted" }[data.kind]);
    } catch {
      setError("root", { message: "Request failed. Please try again." });
    }
  }

  const error = errors.root?.message ?? Object.values(errors)[0]?.message;
  return (
    <dialog ref={ref} aria-labelledby="state-title" onCancel={(e) => { e.preventDefault(); if (!isSubmitting) close(); }}
      className="m-auto w-[min(440px,92vw)] rounded-xl border border-white/10 bg-[#1e1f20] p-6 text-[13px] text-zinc-100 backdrop:bg-black/65">
      <form noValidate onSubmit={handleSubmit(submit)} className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 id="state-title" className="text-lg font-semibold">{title}</h2>
          <button type="button" aria-label="Close" disabled={isSubmitting} onClick={() => close()} className={tool}><X size={18} /></button>
        </div>
        <fieldset disabled={isSubmitting} className="min-w-0 space-y-4">
          {removing ? (
            <>
              <p className="wrap-anywhere">Delete <strong>{mode.state.name}</strong>? Its work items will move to the selected state.</p>
              {choices.length ? <label className="block">Move work items to
                <select className={field} {...register("transfer_to_state_id")}>
                  <option disabled value="">Choose a state</option>
                  {choices.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.group}</option>)}
                </select>
              </label> : <p className="text-amber-300">Create another state first.</p>}
            </>
          ) : (
            <>
              <div className="flex gap-3">
                <label>Color<input className={field + " h-9 w-12 cursor-pointer p-1"} type="color" {...register("color")} /></label>
                <label className="min-w-0 flex-1">State name<input autoFocus maxLength={50} className={field} placeholder="In review" {...register("name")} /></label>
              </div>
              <div className="grid grid-cols-[2fr_1fr] gap-3">
                <label>Group<select className={field + " capitalize"} {...register("group")}>
                  {groups.map((g) => <option key={g} value={g}>{g}</option>)}
                </select></label>
                <label>Order<input type="number" min={0} className={field} {...register("order", { valueAsNumber: true })} /></label>
              </div>
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-sky-400" {...register("is_default")} />Default for new work items</label>
            </>
          )}
        </fieldset>
        {error && <p role="alert" className="text-red-300">{error}</p>}
        <footer className="flex justify-end gap-4 border-t border-white/10 pt-4">
          <button type="button" disabled={isSubmitting} onClick={() => close()} className="cursor-pointer">Cancel</button>
          <button type="submit" disabled={!saveAction || isSubmitting || (removing && !choices.length)}
            className={removing ? "rounded-md bg-red-600 px-3 py-2 text-white enabled:cursor-pointer disabled:opacity-40" : button}>
            {isSubmitting ? "Saving…" : mode.kind === "edit" ? "Save changes" : title}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
