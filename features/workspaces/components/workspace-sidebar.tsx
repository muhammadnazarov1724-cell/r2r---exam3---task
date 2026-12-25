"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import { useWorkspace } from "./workspace-context";
import {
  Building2, Users, UserRound, Blocks, BriefcaseBusiness, ChevronDown, ChevronRight, Diamond, Ellipsis,
  House, MessageSquare, Menu, PanelLeftClose, PanelLeftOpen, X, PenLine, Settings, SlidersHorizontal,
  Sparkles, SquareStack, StickyNote, UserRoundCheck,
} from "lucide-react";

const tools = [
  { label: "Work", icon: Blocks, href: "/workspaces" },
  { label: "Wiki", icon: Diamond },
  { label: "AI", icon: Sparkles },
  { label: "Settings", icon: Settings, href: "/workspaces/settings" },
];

const shortcuts = [
  { label: "Home", icon: House },
  { label: "Drafts", icon: PenLine },
  { label: "Your work", icon: UserRoundCheck },
  { label: "Stickies", icon: StickyNote },
];

const row = "flex h-8 shrink-0 items-center gap-2 rounded-lg px-2";
const heading = "mt-3 flex h-8 shrink-0 items-center justify-between px-2 text-[13px] font-semibold text-[#afb2b3]";

const toggleStyle = "grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-[#c8cbcc] hover:bg-[#303031] hover:text-white";

export function WorkspaceSidebar() {
  const workspace = useWorkspace();
  const [collapsed, setCollapsed] = useState(false);
  const active = ["settings", "profile"].includes(useSelectedLayoutSegments().at(-1) ?? "") ? "Settings" : "Work";

  return (
    <>
      <aside className="hidden w-[60px] shrink-0 flex-col items-center py-3 text-[11px] font-medium text-[#c8cbcc] lg:flex">
        {collapsed && (
          <button
            className={toggleStyle + " mb-3"}
            aria-label="Open sidebar"
            title="Open sidebar"
            aria-expanded={false}
            aria-controls="workspace-panel"
            onClick={() => setCollapsed(false)}
          >
            <PanelLeftOpen size={18} />
          </button>
        )}
        {tools.map(({ label, icon: Icon, href }) => {
          const content = (
            <>
              <span className={`grid size-8 place-items-center rounded-md ${label === active ? "bg-[#272728] text-white" : "text-[#afb2b3]"}`}>
                <Icon size={18} />
              </span>
              {label}
            </>
          );
          const style = "mb-3 flex flex-col items-center gap-0.5 " +
            (label === "Settings" ? "border-t border-[#363839] pt-4" : "");
          return href ? (
            <Link key={label} href={label === "Settings" ? workspace.settings : workspace.home} className={style} aria-current={label === active ? "page" : undefined}>
              {content}
            </Link>
          ) : <div key={label} className={style}>{content}</div>;
        })}
        <MessageSquare size={18} className="mt-auto" />
      </aside>

      <aside
        id="workspace-panel"
        inert={collapsed}
        className={`peer hidden shrink-0 overflow-hidden transition-[width] duration-200 ease-out motion-reduce:transition-none lg:block ${collapsed ? "w-0" : "w-[250px]"}`}
      >
        <div className="flex h-full w-[250px] flex-col rounded-l-lg border border-[#252526] bg-[#141415] font-medium text-[#c8cbcc]">
          <div className="flex h-12 shrink-0 items-center gap-3 pr-2 pl-4">
            <h2 className="mr-auto text-base text-white">{active}</h2>
            {active === "Work" && <SlidersHorizontal size={16} />}
            <button
              className={toggleStyle}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              aria-expanded={!collapsed}
              aria-controls="workspace-panel"
              onClick={() => setCollapsed(true)}
            >
              <PanelLeftClose size={17} />
            </button>
          </div>
          <PanelContent settings={active === "Settings"} />
        </div>
      </aside>
    </>
  );
}

export function MobileSidebar() {
  const workspace = useWorkspace();
  const drawer = useRef<HTMLDialogElement>(null);
  const settings = ["settings", "profile"].includes(useSelectedLayoutSegments().at(-1) ?? "");
  const close = () => drawer.current?.close();

  return (
    <div className="lg:hidden">
      <button className={toggleStyle} aria-label="Open sidebar" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}>
        <Menu size={20} />
      </button>
      <dialog
        ref={drawer}
        aria-label="Navigation"
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}
        className="m-0 h-dvh max-h-none w-[min(300px,88vw)] bg-[#141415] text-[#c8cbcc] backdrop:bg-black/60"
      >
        <div className="flex h-full flex-col font-medium">
          <nav className="flex items-center gap-5 border-b border-[#303031] p-3">
            <Link href={workspace.home} onClick={close} className={settings ? "" : "text-sky-400"}>Work</Link>
            <Link href={workspace.settings} onClick={close} className={settings ? "text-sky-400" : ""}>Settings</Link>
            <button className={toggleStyle + " ml-auto"} aria-label="Close sidebar" onClick={close}><X size={20} /></button>
          </nav>
          <PanelContent settings={settings} onNavigate={close} />
        </div>
      </dialog>
    </div>
  );
}

function PanelContent({ settings, onNavigate }: { settings: boolean; onNavigate?: () => void }) {
  const { active, settings: settingsPath } = useWorkspace();
  const segments = useSelectedLayoutSegments();
  const profile = !active || segments.length === 1 || segments.at(-1) === "profile";
  const highlight = " bg-[#2c2c2d] text-white";
  if (settings) {
    return (
      <div className="overflow-y-auto px-3">
        <h3 className={heading}>Account</h3>
        <Link href={active ? settingsPath + "/profile" : settingsPath} onClick={onNavigate}
          aria-current={profile ? "page" : undefined} className={row + (profile ? highlight : " hover:bg-white/5")}>
          <UserRound size={16} /> Profile
        </Link>
        <h3 className={heading}>Workspace</h3>
        {active && (
          <Link href={settingsPath} onClick={onNavigate} aria-current={!profile ? "page" : undefined}
            className={row + (!profile ? highlight : " hover:bg-white/5")}>
            <Building2 size={16} /> General
          </Link>
        )}
        <div className={row}><Users size={16} /> Members</div>
        <div className={row}><Building2 size={16} /> Workspace Governance</div>
        <div className={row}><BriefcaseBusiness size={16} /> Projects</div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-1 flex-col overflow-y-auto px-3 pb-3">
        <button disabled className="my-3 mt-0.5 flex h-8 shrink-0 items-center gap-2 rounded-md border border-[#36393a] bg-[#1f2021] px-3">
          <SquareStack size={16} /> New work item
        </button>
        {shortcuts.map(({ label, icon: Icon }) => (
          <div key={label} className={`${row} ${label === "Home" ? "bg-[#2c2c2d] text-[#e5e6e7]" : ""}`}>
            <Icon size={16} /> {label}
          </div>
        ))}
        <h3 className={heading}><span className="truncate">{active?.name ?? "Workspace"}</span> <ChevronDown size={14} /></h3>
        <div className={row}><BriefcaseBusiness size={16} /> Projects</div>
        <div className={row}><Ellipsis size={16} /> More</div>
        <h3 className={heading}>Projects <ChevronDown size={14} /></h3>
        {active && <p className="truncate px-2 py-1 text-xs text-zinc-500">/{active.slug}</p>}
        <div className="mt-auto flex items-center justify-between px-2 pt-6 pb-1 text-[13px] text-[#afb2b3]">
          Try <ChevronRight size={14} />
        </div>
      </div>
      <div className="border-t border-[#252526] px-3 py-2.5">
        <span className="inline-block rounded-md bg-[#232425] px-2.5 py-1 text-[13px]">Business trial ends in 13d</span>
      </div>
    </>
  );
}
