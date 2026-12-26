import { NotificationTarget } from "@/features/notifications/components/notification-menu";
import { CircleHelp, Search } from "lucide-react";

import { MobileSidebar } from "./workspace-sidebar";
import { AccountMenu } from "./account-menu";

type TopBarProps = {
  name: string;
  userId: string;
  signOut?: () => Promise<void>;
};

export function TopBar({ name, userId, signOut }: TopBarProps) {
  return (
    <header className="relative flex h-12 shrink-0 items-center justify-between gap-2 px-2 sm:h-10 sm:gap-4 sm:px-[19px]">
      <MobileSidebar />
      <AccountMenu name={name} userId={userId} signOut={signOut} />
      <div className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#2e3031] bg-[#1f2021] px-2 text-[#969a9d] md:absolute md:left-1/2 md:w-1/4 md:max-w-[364px] md:-translate-x-1/2">
        <Search size={14} /> Search
      </div>
      <div className="flex items-center gap-4 text-[#c8cccd]">
        <button disabled className="hidden h-7 rounded-md border border-[#36393a] bg-[#1f2021] px-2.5 text-[13px] font-medium md:block">
          Get started
        </button>
        <NotificationTarget />
        <CircleHelp size={18} className="hidden sm:block" />
        <span className="grid size-5 place-items-center rounded-full bg-[#33691e] text-[10px] text-white">{name.slice(0, 1).toUpperCase()}</span>
      </div>
    </header>
  );
}
