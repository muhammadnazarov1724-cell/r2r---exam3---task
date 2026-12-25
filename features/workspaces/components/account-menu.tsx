"use client";

import { WorkspaceList } from "./workspace-list";
import { useWorkspace } from "./workspace-context";
import { ChevronDown, LogOut, Mails } from "lucide-react";
import { CreateWorkspaceButton } from "./create-workspace-dialog";
import styles from "./account-menu.module.css";

type AccountMenuProps = {
  name: string;
  userId: string;
  signOut?: () => Promise<void>;
};

const row = "flex h-8 w-full items-center gap-1.5 rounded-md px-2 text-left";

export function AccountMenu({ name, userId, signOut }: AccountMenuProps) {
  const { active } = useWorkspace();
  const title = active?.name ?? name;
  const initial = title.slice(0, 1).toUpperCase();

  return (
    <div className="group min-w-0 max-w-[44%] md:max-w-[32%]">
      <button
        type="button"
        popoverTarget="account-menu"
        className="flex h-8 max-w-full cursor-pointer items-center gap-2 rounded px-1.5 font-medium hover:bg-[#191a1a] group-has-[:popover-open]:bg-[#191a1a]"
      >
        <span className="grid size-[22px] shrink-0 place-items-center rounded bg-[#bd5109] text-xs">{initial}</span>
        <span className="truncate">{title}</span>
        <ChevronDown size={15} className="text-[#979b9e] transition-transform group-has-[:popover-open]:rotate-180 motion-reduce:transition-none" />
      </button>

      <div
        id="account-menu"
        popover="auto"
        className={`${styles.panel} fixed inset-auto top-[50px] left-4 m-0 max-h-[calc(100dvh-62px)] w-[322px] max-w-[calc(100vw-32px)] overflow-y-auto rounded-lg border border-[#28292a] bg-[#1f2021] text-[13px] text-[#e5e6e7] shadow-xl sm:top-[42px]`}
      >
        <WorkspaceList userId={userId} />

        <div className="border-y border-[#262728] p-1">
          <CreateWorkspaceButton />
          <button disabled className={row}><Mails size={16} /> Workspace invites</button>
        </div>

        <form action={signOut} className="p-1">
          <button type="submit" disabled={!signOut} className={`${row} text-[#ffa49e] enabled:cursor-pointer hover:bg-red-400/10 disabled:cursor-not-allowed`}>
            <LogOut size={16} /> Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
