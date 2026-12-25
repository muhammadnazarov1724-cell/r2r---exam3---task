"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CirclePlus, Blocks } from "lucide-react";
import { createWorkspaceSchema, type CreateWorkspaceInput } from "../schema";

const field = "mt-2 flex h-9 w-full items-center rounded-md border border-[#303133] bg-[#1f2021] px-3 text-sm outline-none focus-within:border-sky-500 focus:border-sky-500";
type Props = {
  email: string;
  createAction?: (data: CreateWorkspaceInput) => Promise<{ slug: string } | { message: string }>;
};

export function CreateWorkspaceButton() {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={(event) => {
        event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
        document.querySelector<HTMLDialogElement>("#create-workspace")?.showModal();
      }}
      className="flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-md px-2 hover:bg-white/5"
    >
      <CirclePlus size={16} /> Create workspace
    </button>
  );
}

export function CreateWorkspaceDialog({ email, createAction }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const { register, reset, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm<CreateWorkspaceInput>({
      resolver: zodResolver(createWorkspaceSchema),
      defaultValues: { name: "", slug: "" },
    });

  const submit = async (values: CreateWorkspaceInput) => {
    if (!createAction) return;
    try {
      const result = await createAction(values);
      if ("message" in result) {
        setError("root", { message: result.message });
        return;
      }
      dialog.current?.close();
      router.push("/workspaces/" + encodeURIComponent(result.slug) + "/home");
    } catch {
      setError("root", { message: "Could not create workspace. Please try again." });
    }
  };

  return (
    <dialog
      id="create-workspace"
      ref={dialog}
      onClose={() => { reset(); dialog.current?.querySelector("form")?.reset(); }}
      onCancel={(event) => { if (isSubmitting) event.preventDefault(); }}
      aria-labelledby="create-title"
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-[#141415] text-[13px] text-[#e5e6e7] backdrop:bg-[#141415]"
    >
      <header className="flex items-center justify-between gap-6 px-6 pt-8 sm:px-[5.5%] sm:pt-[7vh]">
        <span className="flex items-center gap-2 text-base font-semibold"><Blocks className="text-sky-400" size={30} /> Taskflow</span>
        <span className="truncate" title={email}>{email}</span>
      </header>
      <form onSubmit={(event) => handleSubmit(submit)(event)} noValidate autoComplete="off" className="mx-auto mt-14 w-[calc(100%-3rem)] max-w-96 space-y-7 pb-12 md:ml-[20%] md:mt-[8vh]">
        <h2 id="create-title" className="mb-10 text-xl font-semibold">Create your workspace</h2>
        <div>
          <label htmlFor="workspace-name">Name your workspace <span className="text-red-300">*</span></label>
          <input id="workspace-name" className={field} placeholder="Something familiar and recognizable" maxLength={100} required {...register("name")} />
          {errors.name && <p className="mt-1 text-red-300" role="alert">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="workspace-slug">Set your workspace’s URL <span className="text-red-300">*</span></label>
          <div className={field}>
            <span className="text-zinc-400">/workspaces/</span>
            <input id="workspace-slug" className="min-w-0 flex-1 outline-none" placeholder="your-team" maxLength={50} autoCapitalize="none" spellCheck={false} required {...register("slug")} />
            <span className="text-zinc-400">/home</span>
          </div>
          {errors.slug && <p className="mt-1 text-red-300" role="alert">{errors.slug.message}</p>}
        </div>
        <label className="block">
          How many people will use this workspace? <span className="text-zinc-400">(optional)</span>
          <select className={field} defaultValue="">
            <option value="">Select a range</option>
            <option>Just me</option><option>2–10</option><option>11–50</option><option>51–200</option><option>201+</option>
          </select>
        </label>
        {errors.root && <p role="alert" className="text-red-300">{errors.root.message}</p>}
        <div className="flex flex-wrap gap-4 text-sm font-medium">
          <button type="submit" disabled={!createAction || isSubmitting} className="rounded-md bg-sky-400 px-3 py-2 text-black enabled:cursor-pointer enabled:hover:bg-sky-300 disabled:bg-[#414547] disabled:text-zinc-400">
            {isSubmitting ? "Creating…" : "Create workspace"}
          </button>
          <button type="button" disabled={isSubmitting} onClick={() => dialog.current?.close()} className="cursor-pointer rounded-md border border-[#383a3b] bg-[#1f2021] px-3 py-2 hover:bg-white/10">Go back</button>
        </div>
      </form>
    </dialog>
  );
}
