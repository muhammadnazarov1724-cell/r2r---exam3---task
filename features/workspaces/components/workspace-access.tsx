"use client";

import { useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Crown, LogOut } from "lucide-react";
import { accessSchema, type AccessAction, type AccessInput, type Member } from "../member-form-schema";

type Props = {
  slug: string;
  owner: boolean;
  others: Member[];
  accessAction?: AccessAction;
};

export function WorkspaceAccess({ slug, owner, others, accessAction }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = owner ? "Transfer ownership" : "Leave workspace";
  const Icon = owner ? Crown : LogOut;
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } =
    useForm<AccessInput>({
      resolver: zodResolver(accessSchema),
      defaultValues: owner ? { kind: "transfer", user_id: "" } : { kind: "leave" },
    });

  async function submit(input: AccessInput) {
    if (!accessAction) return;
    try {
      const result = await accessAction(slug, input);
      if ("message" in result) setError("root", { message: result.message });
      else dialog.current?.close();
    } catch {
      setError("root", { message: "Request failed. Please try again." });
    }
  }

  const error = errors.root?.message ?? Object.values(errors)[0]?.message;
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#1f2021] p-4 text-[13px]">
      <div>
        <h3 className="flex items-center gap-2 font-medium"><Icon size={16} />{title}</h3>
        <p className="mt-1 text-zinc-400">
          {owner ? others.length ? "Choose another member to own this workspace." : "Add another member first." : "You’ll lose access to this workspace and its projects."}
        </p>
      </div>
      <button disabled={owner && !others.length} onClick={() => { reset(); dialog.current?.showModal(); }}
        className="rounded-md border border-red-400 px-3 py-1.5 text-red-300 enabled:cursor-pointer enabled:hover:bg-red-400/10 disabled:opacity-40">
        {title}
      </button>
      <dialog ref={dialog} aria-labelledby="access-title" onCancel={(event) => { if (isSubmitting) event.preventDefault(); }}
        className="m-auto w-[min(420px,92vw)] rounded-xl border border-white/10 bg-[#1e1f20] p-6 text-sm text-zinc-100 shadow-xl backdrop:bg-black/60">
        <form noValidate onSubmit={(event) => handleSubmit(submit)(event)} className="space-y-5">
          <h2 id="access-title" className="text-lg font-semibold">{title}?</h2>
          <p className="wrap-anywhere text-zinc-300">
            {owner ? `You’ll give up owner permissions in /${slug}. Only the new owner can transfer them back.` :
              `You’ll need to be added or invited again to access /${slug}.`}
          </p>
          {owner && (
            <label className="block">New owner
              <select disabled={isSubmitting} {...register("user_id")}
                className="mt-2 h-10 w-full rounded-md border border-white/15 bg-[#151617] px-3 focus:border-sky-400">
                <option disabled value="">Select a member</option>
                {others.map(({ user_id, user }) => (
                  <option key={user_id} value={user_id}>{user.display_name} ({user.email})</option>
                ))}
              </select>
            </label>
          )}
          {!accessAction && <p className="text-amber-300">Server action not connected yet.</p>}
          {error && <p role="alert" className="text-red-300">{String(error)}</p>}
          <div className="flex justify-end gap-4 border-t border-white/10 pt-4 text-[13px]">
            <button type="button" disabled={isSubmitting} onClick={() => dialog.current?.close()} className="cursor-pointer">Cancel</button>
            <button disabled={!accessAction || isSubmitting} className="rounded-md bg-red-600 px-3 py-2 font-medium enabled:cursor-pointer disabled:opacity-40">
              {isSubmitting ? "Saving…" : title}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
