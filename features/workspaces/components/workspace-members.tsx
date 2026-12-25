"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Crown, Search, UserMinus, UserPlus, Users } from "lucide-react";
import { BackToWork } from "./workspace-home";
import { MemberDialog, type DialogMode } from "./member-dialog";
import { WorkspaceAccess } from "./workspace-access";
import type { Member, MemberAction, AccessAction } from "../member-form-schema";

type Props = {
  slug: string;
  userId: string;
  members?: Member[];
  memberAction?: MemberAction;
  accessAction?: AccessAction;
  invite: boolean;
};

export function WorkspaceMembers({ slug, userId, members, memberAction, accessAction, invite }: Props) {
  const router = useRouter();
  const role = members?.find((item) => item.user_id === userId)?.role;
  const manage = !members || role === "owner" || role === "admin";
  const [mode, setMode] = useState<DialogMode | null>(invite && manage ? { kind: "invite" } : null);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const visible = members?.filter(({ user }) =>
    (user.display_name + " " + user.email).toLowerCase().includes(search.trim().toLowerCase())
  );

  function close(message = "") {
    setMode(null);
    setNotice(message);
    if (invite) router.replace("/workspaces/" + encodeURIComponent(slug) + "/settings/members");
  }

  return (
    <>
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-[#252526] px-5 text-[13px] font-medium">
        <h1 className="flex items-center gap-2"><Users size={16} /> Members</h1>
        <BackToWork />
      </header>
      <div className="flex-1 overflow-y-auto px-4 sm:px-10">
        <section className="mx-auto max-w-[880px] py-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Workspace members {members && <span className="ml-1 text-sm text-zinc-400">{members.length}</span>}</h2>
              <p className="mt-1 text-[13px] text-zinc-400">People with access to /{slug}</p>
            </div>
            {manage && (
              <button onClick={() => setMode({ kind: "invite" })} className="flex cursor-pointer items-center gap-2 rounded-md bg-sky-400 px-3 py-2 text-[13px] font-medium text-black hover:bg-sky-300">
                <UserPlus size={15} /> Invite members
              </button>
            )}
          </div>
          <label className="mt-7 mb-4 flex h-9 max-w-sm items-center gap-2 rounded-md border border-white/10 bg-[#1f2021] px-3 text-zinc-400 focus-within:border-sky-400">
            <Search size={15} />
            <input type="search" aria-label="Search members" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email" className="min-w-0 flex-1 text-[13px] text-white outline-none" />
          </label>
          {notice && <p role="status" className="mb-3 text-emerald-400">{notice}</p>}
          <div className="divide-y divide-white/5 overflow-hidden rounded-lg border border-white/10">
            <div className="grid grid-cols-[1fr_90px_32px] items-center bg-white/5 px-3 py-2.5 text-xs font-medium text-zinc-400 sm:grid-cols-[1fr_140px_32px] sm:px-5">
              <span>Member</span><span>Role</span>
            </div>
            {visible?.map((item) => {
              const self = item.user_id === userId;
              const editable = manage && !self && item.role !== "owner";
              return (
                <div key={item.user_id} className="grid grid-cols-[1fr_90px_32px] items-center px-3 py-4 text-[13px] hover:bg-white/[0.025] sm:grid-cols-[1fr_140px_32px] sm:px-5">
                  <div className="flex min-w-0 items-center gap-3 pr-2">
                    <span className="hidden size-9 shrink-0 place-items-center rounded-full bg-sky-400/15 text-sky-300 sm:grid">{item.user.display_name[0]?.toUpperCase()}</span>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{item.user.display_name}{self && <span className="text-zinc-400"> (you)</span>}</p>
                      <p className="truncate text-xs text-zinc-400" title={item.user.email}>{item.user.email}</p>
                    </div>
                  </div>
                  <button disabled={!editable} onClick={() => setMode({ kind: "edit", member: item })}
                    className="flex items-center gap-1.5 justify-self-start rounded px-1 py-1 capitalize enabled:cursor-pointer enabled:hover:bg-white/10">
                    {item.role === "owner" && <Crown size={14} className="text-amber-400" />}
                    {item.role}{editable && <ChevronDown size={13} />}
                  </button>
                  {editable && (
                    <button aria-label={"Remove " + item.user.display_name} onClick={() => setMode({ kind: "remove", member: item })}
                      className="grid size-8 cursor-pointer place-items-center rounded text-zinc-400 hover:bg-red-400/10 hover:text-red-300"><UserMinus size={16} /></button>
                  )}
                </div>
              );
            })}
            {!visible?.length && <p className="px-4 py-12 text-center text-zinc-400">{!members ? "Member list not connected yet" : search ? "No matching members" : "No members yet"}</p>}
          </div>
          {role && members && (
            <WorkspaceAccess
              key={role}
              slug={slug}
              owner={role === "owner"}
              others={members.filter((item) => item.user_id !== userId)}
              accessAction={accessAction}
            />
          )}
        </section>
      </div>
      {mode && <MemberDialog mode={mode} slug={slug} action={memberAction} close={close} />}
    </>
  );
}
