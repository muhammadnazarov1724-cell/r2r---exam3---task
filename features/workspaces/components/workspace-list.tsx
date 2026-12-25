"use client";

import Link from "next/link";
import { Check, Settings, UserPlus } from "lucide-react";
import { useWorkspace } from "./workspace-context";

const smallButton = "flex items-center gap-1 rounded-md border border-[#36393a] bg-[#1f2021] px-2 py-0.5 text-[#c8cbcc]";

export function WorkspaceList({ userId }: { userId: string }) {
  const { active, workspaces, settings } = useWorkspace();
  const others = workspaces.filter((item) => item.id !== active?.id);

  return (
    <div className="p-1" onClick={(event) => {
      if ((event.target as Element).closest("a")) event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
    }}>
      <div className="rounded-md bg-[#2e2f30] p-2">
        {active ? (
          <div className="flex items-start gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-md bg-[#bd5109]">{active.name[0]?.toUpperCase()}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{active.name}</p>
              <p className="truncate text-xs text-[#afb2b3]">/{active.slug} {active.owner_id === userId && "· Owner"}</p>
            </div>
            <Check size={16} aria-label="Current workspace" />
          </div>
        ) : <p className="text-zinc-300">{others.length ? "Choose a workspace" : "No workspaces yet"}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={settings} className={smallButton + " hover:bg-[#373839]"}><Settings size={14} /> Settings</Link>
          {active && (
            <Link href={settings + "/members?invite=1"} className={smallButton + " hover:bg-[#373839]"}>
              <UserPlus size={14} /> Invite members
            </Link>
          )}
        </div>
      </div>
      {others.map((item) => (
        <Link key={item.id} href={"/workspaces/" + encodeURIComponent(item.slug) + "/home"}
          className="flex items-center gap-2 rounded-md p-2 hover:bg-white/5">
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-[#bd5109]">{item.name[0]?.toUpperCase()}</span>
          <div className="min-w-0">
            <p className="truncate font-medium">{item.name}</p>
            <p className="truncate text-xs text-[#afb2b3]">/{item.slug} {item.owner_id === userId && "· Owner"}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
