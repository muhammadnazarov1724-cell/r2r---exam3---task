"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { memberFormSchema, roles, type Member, type MemberAction, type MemberInput } from "../member-form-schema";

export type DialogMode = { kind: "invite" | "add" } | { kind: "edit" | "remove"; member: Member };

type Props = {
  mode: DialogMode;
  slug: string;
  action?: MemberAction;
  close: (notice?: string) => void;
};

const field = "mt-2 h-10 w-full rounded-md border border-white/15 bg-[#151617] px-3 text-sm outline-none focus:border-sky-400";
const titles = { invite: "Invite by email", add: "Add by ID", edit: "Change role", remove: "Remove member" };
const notices = { invite: "Invitation created", add: "Member added", edit: "Role updated", remove: "Member removed" };

export function MemberDialog({ mode, slug, action, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [link, setLink] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [kind, setKind] = useState(mode.kind);
  const target = "member" in mode ? mode.member : undefined;
  const { register, handleSubmit, setError, setValue, clearErrors, formState: { errors, isSubmitting } } =
    useForm<MemberInput>({
      resolver: zodResolver(memberFormSchema),
      defaultValues: { kind: mode.kind, user_id: target?.user_id, role: target && target.role !== "owner" ? target.role : "member" },
    });

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  async function submit(values: MemberInput) {
    if (!action) return;
    try {
      const result = await action(slug, values);
      if ("message" in result) setError("root", { message: result.message });
      else if (result.invitePath) setLink(window.location.origin + result.invitePath);
      else close(notices[values.kind]);
    } catch {
      setError("root", { message: "Request failed. Please try again." });
    }
  }

  const error = errors.root?.message ?? Object.values(errors)[0]?.message;

  return (
    <dialog ref={dialog} aria-labelledby="member-title"
      onCancel={(event) => { event.preventDefault(); if (!isSubmitting) close(); }}
      className="m-auto w-[min(420px,92vw)] rounded-xl border border-white/10 bg-[#1e1f20] p-6 text-sm text-zinc-100 shadow-xl backdrop:bg-black/60">
      {link ? (
        <div className="space-y-4">
          <h2 id="member-title" className="text-lg font-semibold">Invitation created</h2>
          <p className="text-zinc-400">Share this link only with the invited person.</p>
          <input className={field} aria-label="Invitation link" readOnly value={link} onFocus={(e) => e.target.select()} />
          <p role="status">{copyStatus}</p>
          <div className="flex justify-end gap-4">
            <button onClick={() => close(notices.invite)}>Done</button>
            <button className="rounded-md bg-sky-400 px-3 py-2 text-black" onClick={async () => {
              try {
                await navigator.clipboard.writeText(link);
                setCopyStatus("Link copied");
              } catch {
                setCopyStatus("Select the link above and copy it manually.");
              }
            }}>Copy link</button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit(submit)} className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 id="member-title" className="text-lg font-semibold">{target ? titles[kind] : "Invite members"}</h2>
            <button type="button" disabled={isSubmitting} aria-label="Close" onClick={() => close()} className="cursor-pointer text-zinc-400 hover:text-white"><X size={18} /></button>
          </div>
          <fieldset className="min-w-0 space-y-5" disabled={isSubmitting}>
            {target ? (
              <>
                <p className="wrap-anywhere text-zinc-300">
                  {kind === "remove" ? "Remove access for " : "Update access for "}
                  <strong>{target.user.display_name}</strong> ({target.user.email}) in /{slug}?
                </p>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 rounded-lg bg-black/25 p-1">
                  {(["invite", "add"] as const).map((tab) => (
                    <button type="button" key={tab} aria-pressed={kind === tab}
                      onClick={() => { setKind(tab); setValue("kind", tab); clearErrors(); }}
                      className="cursor-pointer rounded-md py-2 text-xs text-zinc-400 aria-pressed:bg-white/10 aria-pressed:text-white">
                      {titles[tab]}
                    </button>
                  ))}
                </div>
                {kind === "invite" ? (
                  <label key="email" className="block">Email address
                    <input type="email" placeholder="name@example.com" className={field} {...register("email")} />
                  </label>
                ) : (
                  <label key="id" className="block">User ID
                    <input placeholder="Existing user’s UUID" className={field} {...register("user_id")} />
                  </label>
                )}
              </>
            )}
            {kind !== "remove" && (
              <label className="block">Role
                <select className={field} {...register("role")}>
                  {roles.map((role) => <option value={role} key={role}>{role[0].toUpperCase() + role.slice(1)}</option>)}
                </select>
              </label>
            )}
          </fieldset>
          {error && <p role="alert" className="text-red-300">{String(error)}</p>}
          <div className="flex justify-end gap-4 border-t border-white/10 pt-4 text-[13px]">
            <button type="button" className="cursor-pointer" disabled={isSubmitting} onClick={() => close()}>Cancel</button>
            <button type="submit" disabled={!action || isSubmitting}
              className={`rounded-md px-3 py-2 font-medium enabled:cursor-pointer disabled:opacity-40 ${kind === "remove" ? "bg-red-600 text-white" : "bg-sky-400 text-black"}`}>
              {isSubmitting ? "Saving…" : kind === "invite" ? "Send invite" : titles[kind]}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
