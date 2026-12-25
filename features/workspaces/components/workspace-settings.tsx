"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2 } from "lucide-react";
import { createWorkspaceSchema, type CreateWorkspaceInput, type Workspace } from "../schema";
import { BackToWork } from "./workspace-home";
import { DeleteWorkspace } from "./delete-workspace";

type Props = {
  workspace: Workspace;
  isOwner: boolean;
  updateAction?: (slug: string, input: CreateWorkspaceInput) => Promise<{ slug: string } | { message: string }>;
  deleteAction?: (slug: string) => Promise<{ success: true } | { message: string }>;
};

const field = "mt-2 h-9 w-full rounded-md border border-[#313233] bg-[#1f2021] px-3 text-sm outline-none focus:border-sky-500 aria-invalid:border-red-400";

export function WorkspaceSettings({ workspace, isOwner, updateAction, deleteAction }: Props) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, setError, reset, formState: { errors, isDirty, isSubmitting } } =
    useForm<CreateWorkspaceInput>({
      resolver: zodResolver(createWorkspaceSchema),
      defaultValues: { name: workspace.name, slug: workspace.slug },
    });

  async function submit(values: CreateWorkspaceInput) {
    if (!updateAction) return;
    setSaved(false);
    try {
      const result = await updateAction(workspace.slug, values);
      if ("message" in result) {
        setError("root", { message: result.message });
        return;
      }
      reset(values);
      setSaved(true);
      if (result.slug !== workspace.slug) {
        router.replace("/workspaces/" + encodeURIComponent(result.slug) + "/settings");
      }
    } catch {
      setError("root", { message: "Unable to save changes. Please try again." });
    }
  }

  return (
    <>
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-[#252526] px-5 text-[13px] font-medium">
        <h1 className="flex items-center gap-2"><Building2 size={16} /> General</h1>
        <BackToWork />
      </header>
      <div className="flex-1 overflow-y-auto px-5 sm:px-10">
        <section className="mx-auto max-w-[800px] py-10 text-[13px]">
          <div className="mb-8 flex items-center gap-5">
            <span className="grid size-14 shrink-0 place-items-center rounded-lg border-2 border-[#292929] bg-[#bf5104] text-xl">
              {workspace.name[0]?.toUpperCase()}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-base font-medium">{workspace.name}</h2>
              <p className="truncate text-zinc-400">/workspaces/{workspace.slug}/home</p>
            </div>
          </div>
          <form onSubmit={handleSubmit(submit)} onChange={() => setSaved(false)} noValidate>
            <fieldset disabled={isSubmitting} className="grid gap-6 md:grid-cols-2 md:gap-8">
              <label>Workspace name
                <input className={field} maxLength={100} aria-invalid={!!errors.name} {...register("name")} />
                {errors.name && <span role="alert" className="text-red-300">{errors.name.message}</span>}
              </label>
              <label>Workspace URL
                <input className={field} maxLength={50} autoCapitalize="none" spellCheck={false} aria-invalid={!!errors.slug} {...register("slug")} />
                {errors.slug && <span role="alert" className="text-red-300">{errors.slug.message}</span>}
              </label>
            </fieldset>
            <p className="mt-3 text-xs text-zinc-400">Only admins and owners can update these details. Changing the URL will break old links.</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button disabled={!updateAction || !isDirty || isSubmitting} className="rounded-md bg-sky-400 px-3 py-2 font-medium text-black enabled:cursor-pointer enabled:hover:bg-sky-300 disabled:bg-[#414547] disabled:text-zinc-400">
                {isSubmitting ? "Saving…" : "Update workspace"}
              </button>
              {saved && <span role="status" className="text-emerald-400">Changes saved</span>}
              {errors.root && <span role="alert" className="text-red-300">{errors.root.message}</span>}
            </div>
          </form>
          {isOwner && <DeleteWorkspace workspace={workspace} deleteAction={deleteAction} disabled={isSubmitting} />}
        </section>
      </div>
    </>
  );
}
