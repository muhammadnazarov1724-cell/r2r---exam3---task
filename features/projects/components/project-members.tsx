"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Search, UserMinus, UserPlus, Users, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Member } from "@/features/workspaces/member-form-schema";
import {
  projectMemberForm, projectRoles, type Project, type ProjectMember,
  type ProjectMemberInput, type ProjectResult,
} from "../schema";

type Props = {
  slug: string;
  project: Project;
  userId: string;
  workspaceMembers: Member[];
  members?: ProjectMember[];
  memberAction?: (slug: string, id: string, input: ProjectMemberInput) => Promise<ProjectResult>;
};

const primary = "flex items-center gap-2 rounded-md bg-sky-400 px-3 py-2 font-medium text-black enabled:cursor-pointer enabled:hover:bg-sky-300 disabled:opacity-50";
const field = "mt-2 block h-10 w-full rounded-md border border-white/10 bg-[#141415] px-3 focus:border-sky-400";

export function ProjectMembers({ slug, project, userId, workspaceMembers, members, memberAction }: Props) {
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [dialog, setDialog] = useState<"add" | ProjectMember | null>(null);
  const base = "/workspaces/" + encodeURIComponent(slug) + "/projects/" + encodeURIComponent(project.id);
  const workspaceRole = workspaceMembers.find((m) => m.user_id === userId)?.role;
  const canInvite = workspaceRole === "owner" || workspaceRole === "admin";
  const canManage = canInvite ||
    members?.some((m) => m.user_id === userId && m.role === "admin");
  const ids = new Set(members?.map((m) => m.user_id));
  const available = workspaceMembers.filter((m) => !ids.has(m.user_id));
  const nobodyAvailable = members && available.length === 0;
  const visible = members?.filter(({ user }) =>
    (user.display_name + " " + user.email).toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-white/10 px-4 text-[13px]">
        <Users size={16} /> Members
        <Link className="ml-auto text-zinc-400 hover:text-white" href={base + "/overview"}>Overview</Link>
      </header>
      <div className="flex-1 overflow-y-auto px-5">
        <section className="mx-auto max-w-[880px] py-10 text-[13px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-lg font-semibold">Project members <span className="text-sm text-zinc-400">{members?.length}</span></h1>
              <p className="mt-1 truncate text-zinc-400">{project.name} · {project.identifier}</p>
            </div>
            {canManage && (nobodyAvailable ? (
              <Link className={primary + " hover:bg-sky-300"}
                href={"/workspaces/" + encodeURIComponent(slug) + "/settings/members" + (canInvite ? "?invite=1" : "")}>
                <UserPlus size={15} />{canInvite ? "Invite to workspace" : "View workspace members"}
              </Link>
            ) : (
              <button className={primary} disabled={!memberAction || !members}
                onClick={() => setDialog("add")}><UserPlus size={15} />Add member</button>
            ))}
          </div>
          <label className="mt-7 mb-4 flex max-w-sm items-center gap-2 rounded-md border border-white/10 bg-[#1f2021] px-3 py-2 text-zinc-400 focus-within:border-sky-400">
            <Search size={15} />
            <input type="search" aria-label="Search members" placeholder="Search by name or email" className="w-full text-white outline-none"
              value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          {nobodyAvailable && canManage && (
            <p className="mb-3 text-zinc-400">
              Everyone in the workspace is already in this project. {canInvite
                ? "Add someone to the workspace first, then return here to add them to the project."
                : "Ask a workspace admin to add someone first."}
            </p>
          )}
          {notice && <p role="status" className="mb-3 text-emerald-400">{notice}</p>}
          <div className="divide-y divide-white/5 overflow-hidden rounded-lg border border-white/10">
            <div className="flex justify-between bg-white/5 py-3 pr-24 pl-4 text-xs text-zinc-400"><span>Member</span><span>Role</span></div>
            {visible?.map((m) => (
              <div key={m.user_id} className="flex items-center gap-3 px-4 py-3 hover:bg-white/[.025]">
                <span className="hidden size-9 place-items-center rounded-full bg-sky-400/15 text-sky-300 sm:grid">{m.user.display_name[0]?.toUpperCase()}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate">{m.user.display_name}{m.user_id === userId && " (you)"}</p>
                  <p className="truncate text-xs text-zinc-400">{m.user.email}</p>
                </div>
                <span className="w-16 capitalize">{m.role}</span>
                <div className="size-8">
                  {canManage && m.user_id !== userId && memberAction && (
                    <button aria-label={"Remove " + m.user.display_name} onClick={() => setDialog(m)}
                      className="grid size-8 cursor-pointer place-items-center rounded text-zinc-400 hover:bg-red-400/10 hover:text-red-300"><UserMinus size={16} /></button>
                  )}
                </div>
              </div>
            ))}
            {!visible?.length && <p className="p-10 text-center text-zinc-400">{!members ? "Project members API not connected yet" : search ? "No matching members" : "No project members yet"}</p>}
          </div>
        </section>
      </div>
      {dialog && memberAction && (
        <MemberDialog target={dialog} project={project} available={available}
          submitAction={(data) => memberAction(slug, project.id, data)}
          close={(message = "") => { setDialog(null); setNotice(message); if (message) setSearch(""); }} />
      )}
    </>
  );
}

function MemberDialog({ target, project, available, submitAction, close }: {
  target: "add" | ProjectMember;
  project: Project;
  available: Member[];
  submitAction: (data: ProjectMemberInput) => Promise<ProjectResult>;
  close: (message?: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const adding = target === "add";
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<ProjectMemberInput>({
    resolver: zodResolver(projectMemberForm),
    defaultValues: adding ? { kind: "add", user_id: "", role: "member" } : { kind: "remove", user_id: target.user_id },
  });
  useEffect(() => { ref.current?.showModal(); }, []);

  async function submit(data: ProjectMemberInput) {
    try {
      const result = await submitAction(data);
      if ("message" in result) setError("root", { message: result.message });
      else close(adding ? "Member added" : "Member removed");
    } catch {
      setError("root", { message: "Request failed. Please try again." });
    }
  }

  const error = errors.root?.message ?? errors.user_id?.message;
  return (
    <dialog ref={ref} aria-labelledby="project-member-title" onCancel={(e) => { e.preventDefault(); if (!isSubmitting) close(); }}
      className="m-auto w-[min(430px,92vw)] rounded-xl border border-white/10 bg-[#1e1f20] p-6 text-sm text-zinc-100 shadow-xl backdrop:bg-black/65">
      <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 id="project-member-title" className="text-lg font-semibold">{adding ? "Add project member" : "Remove project member?"}</h2>
          <button type="button" aria-label="Close" disabled={isSubmitting} onClick={() => close()} className="cursor-pointer text-zinc-400"><X size={18} /></button>
        </div>
        {adding ? (
          <fieldset disabled={isSubmitting} className="min-w-0 space-y-4">
            <label className="block">Workspace member
              <select className={field} {...register("user_id")}>
                <option disabled value="">Choose a member</option>
                {available.map((m) => <option key={m.user_id} value={m.user_id}>{m.user.display_name} ({m.user.email})</option>)}
              </select>
            </label>
            <label className="block">Project role
              <select className={field} {...register("role")}>
                {projectRoles.map((role) => <option key={role} value={role}>{role[0].toUpperCase() + role.slice(1)}</option>)}
              </select>
            </label>
          </fieldset>
        ) : (
          <p className="text-zinc-300 wrap-anywhere">Remove <strong>{target.user.display_name}</strong> ({target.user.email}) from <strong>{project.name}</strong>? They will remain in the workspace.</p>
        )}
        {error && <p role="alert" className="text-red-300">{error}</p>}
        <footer className="flex justify-end gap-4 border-t border-white/10 pt-4 text-[13px]">
          <button type="button" disabled={isSubmitting} onClick={() => close()} className="cursor-pointer">Cancel</button>
          <button type="submit" disabled={isSubmitting} className={adding ? primary : "cursor-pointer rounded-md bg-red-600 px-3 py-2 text-white"}>
            {isSubmitting ? "Saving…" : adding ? "Add member" : "Remove member"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
