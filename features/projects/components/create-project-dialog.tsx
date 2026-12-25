"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BriefcaseBusiness, UserRound, X } from "lucide-react";
import { createProjectSchema, type CreateAction, type ProjectInput } from "../schema";

export type ProjectFormProps = {
  slug: string;
  leads?: { id: string; name: string }[];
  createAction?: CreateAction;
};

const field = "min-w-0 rounded-md border border-white/10 bg-[#1f2021] px-3 py-2 outline-none placeholder:text-zinc-400 focus:border-sky-400";

export function CreateProjectDialog({ slug, leads, createAction, close }: ProjectFormProps & { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [manualCode, setManualCode] = useState(false);
  const { register, setValue, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<ProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: "", identifier: "", description: "", lead_id: null },
  });

  useEffect(() => { dialog.current?.showModal(); }, []);

  async function submit(input: ProjectInput) {
    if (!createAction) return;
    try {
      const result = await createAction(slug, input);
      if ("message" in result) return setError("root", { message: result.message });
      router.push("/workspaces/" + encodeURIComponent(slug) + "/projects/" + encodeURIComponent(result.id) + "/issues");
      close();
    } catch {
      setError("root", { message: "Could not create project. Please try again." });
    }
  }

  const error = errors.root?.message ?? Object.values(errors)[0]?.message;
  return (
    <dialog ref={dialog} aria-label="Create project"
      onCancel={(e) => { e.preventDefault(); if (!isSubmitting) close(); }}
      className="m-auto max-h-[94dvh] w-[min(800px,94vw)] rounded-xl border border-white/10 bg-[#141415] text-sm text-zinc-100 shadow-2xl backdrop:bg-black/75">
      <form noValidate onSubmit={handleSubmit(submit)}>
        <div className="relative m-3 mb-9 h-32 rounded-lg bg-[url('/project-cover.svg')] bg-cover bg-center sm:h-44">
          <button type="button" aria-label="Close" disabled={isSubmitting} onClick={close}
            className="absolute top-2 right-2 cursor-pointer rounded-md bg-black/25 p-2 hover:bg-black/50"><X size={18} /></button>
          <span className="absolute -bottom-5 left-3 grid size-11 place-items-center rounded-lg border border-white/10 bg-[#202122]"><BriefcaseBusiness size={20} /></span>
        </div>
        <fieldset disabled={isSubmitting} className="min-w-0 space-y-3 px-6 pb-7">
          <div className="grid gap-2 sm:grid-cols-[3fr_1fr]">
            <input autoFocus aria-label="Project name" placeholder="Project name" maxLength={100} className={field}
              {...register("name", { onChange: (e) => {
                if (!manualCode) setValue("identifier", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5));
              } })} />
            <input aria-label="Project ID" title="1–10 characters, A–Z or 0–9" placeholder="Project ID" maxLength={10} className={field}
              {...register("identifier", { onChange: (e) => {
                setManualCode(Boolean(e.target.value));
                setValue("identifier", e.target.value.toUpperCase());
              } })} />
          </div>
          <textarea aria-label="Description" placeholder="Description" maxLength={500} className={field + " min-h-24 w-full"} {...register("description")} />
          <label className="flex w-fit max-w-full items-center gap-2 rounded-md border border-white/10 bg-[#1f2021] px-2 py-1 text-xs">
            <UserRound size={14} />
            <select aria-label="Project lead" className="min-w-0" {...register("lead_id", { setValueAs: (value) => value || null })}>
              <option value="">No lead</option>
              {leads?.map((lead) => <option key={lead.id} value={lead.id}>{lead.name}</option>)}
            </select>
          </label>
          {error && <p role="alert" className="wrap-anywhere text-red-300">{error}</p>}
          {!createAction && <p className="text-xs text-amber-300">Preview only. Project creation is not connected yet.</p>}
        </fieldset>
        <footer className="flex justify-end gap-3 border-t border-white/10 p-4 text-[13px]">
          <button type="button" disabled={isSubmitting} onClick={close} className="cursor-pointer rounded-md border border-white/15 bg-white/5 px-3 py-1.5">Cancel</button>
          <button disabled={!createAction || isSubmitting} className="rounded-md bg-sky-400 px-3 py-1.5 font-medium text-black enabled:cursor-pointer enabled:hover:bg-sky-300 disabled:opacity-50">
            {isSubmitting ? "Creating…" : "Create project"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
