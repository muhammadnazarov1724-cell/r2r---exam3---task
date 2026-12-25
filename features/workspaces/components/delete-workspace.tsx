"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Workspace } from "../schema";

type Props = {
  workspace: Workspace;
  disabled: boolean;
  deleteAction?: (slug: string) => Promise<{ success: true } | { message: string }>;
};

export function DeleteWorkspace({ workspace, disabled, deleteAction }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function remove() {
    if (!deleteAction || pending || confirmation !== workspace.slug) return;
    setPending(true);
    setError("");
    try {
      const result = await deleteAction(workspace.slug);
      if ("message" in result) {
        setError(result.message);
        return;
      }
      dialog.current?.close();
      router.replace("/workspaces");
    } catch {
      setError("Unable to delete workspace. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mt-12 flex flex-wrap items-center justify-between gap-5 rounded-lg border border-white/5 bg-[#1f2021] p-4">
      <div className="flex-1 basis-64">
        <h2 className="text-sm font-medium">Delete this workspace</h2>
        <p className="mt-2 text-xs leading-5 text-zinc-400">This removes the workspace and its projects for everyone. This action cannot be undone.</p>
      </div>
      <button type="button" disabled={disabled} onClick={() => dialog.current?.showModal()}
        className="cursor-pointer rounded-md border border-red-400 px-2 py-1 text-red-300 hover:bg-red-400/10">
        Delete
      </button>
      <dialog ref={dialog} aria-labelledby="delete-title"
        onCancel={(event) => { if (pending) event.preventDefault(); }}
        onClose={() => { setConfirmation(""); setError(""); }}
        className="m-auto w-[min(420px,92vw)] rounded-xl border border-white/10 bg-[#1f2021] p-6 text-zinc-100 shadow-xl backdrop:bg-black/70">
        <h2 id="delete-title" className="mb-3 wrap-anywhere text-lg font-semibold">Delete {workspace.name}?</h2>
        <p className="mb-4 text-zinc-400">All members will lose access. You cannot undo this.</p>
        <label className="block wrap-anywhere">
          Type <strong>{workspace.slug}</strong> to confirm
          <input autoComplete="off" autoCapitalize="none" spellCheck={false}
            value={confirmation} onChange={(event) => setConfirmation(event.target.value)}
            className="mt-2 h-10 w-full rounded-md border border-white/15 bg-[#151517] px-3 outline-none focus:border-red-400" />
        </label>
        {error && <p role="alert" className="mt-3 text-red-300">{error}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button disabled={pending} onClick={() => dialog.current?.close()} className="cursor-pointer px-3">Cancel</button>
          <button disabled={!deleteAction || pending || confirmation !== workspace.slug} onClick={remove}
            className="rounded-md bg-red-600 px-3 py-2 font-medium text-white enabled:cursor-pointer disabled:opacity-40">
            {pending ? "Deleting…" : "Delete workspace"}
          </button>
        </div>
      </dialog>
    </section>
  );
}
