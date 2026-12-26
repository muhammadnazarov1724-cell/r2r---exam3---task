"use client";

import { ProjectListContext } from "@/features/projects/components/project-navigation";
import { useContext, useRef, useState } from "react";
import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import { useWorkspace } from "./workspace-context";
import {
  ArrowLeft,
  CircleDot,
  Trash2,
  Search,
  Building2,
  Users,
  UserRound,
  Blocks,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  Diamond,
  Ellipsis,
  House,
  MessageSquare,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Settings,
  SlidersHorizontal,
  Sparkles,
  SquareStack,
  StickyNote,
  UserRoundCheck,
  Tag,
  ChartNoAxesCombined,
  Layers,
  FileText,
} from "lucide-react";

const tools = [
  { label: "Work", icon: Blocks, href: "/workspaces" },
  { label: "Wiki", icon: Diamond },
  { label: "AI", icon: Sparkles },
  { label: "Settings", icon: Settings, href: "/workspaces/settings" },
];

const shortcuts = [
  { label: "Home", icon: House },
  { label: "Your work", icon: UserRoundCheck },
  { label: "Stickies", icon: StickyNote },
];

const row = "flex h-8 shrink-0 items-center gap-2 rounded-lg px-2";
const heading =
  "mt-3 flex h-8 shrink-0 items-center justify-between px-2 text-[13px] font-semibold text-[#afb2b3]";

const toggleStyle =
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-[#c8cbcc] hover:bg-[#303031] hover:text-white";

function useWorkspaceSettings() {
  const segments = useSelectedLayoutSegments();
  return (
    segments[1] === "settings" ||
    (segments.length === 1 && segments[0] === "settings")
  );
}

export function WorkspaceSidebar() {
  const workspace = useWorkspace();
  const [collapsed, setCollapsed] = useState(false);
  const segments = useSelectedLayoutSegments();
  const projectSettings =
    segments[1] === "projects" && segments[3] === "settings";
  const active =
    useWorkspaceSettings() || projectSettings ? "Settings" : "Work";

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
              <span
                className={`grid size-8 place-items-center rounded-md ${label === active ? "bg-[#272728] text-white" : "text-[#afb2b3]"}`}
              >
                <Icon size={18} />
              </span>
              {label}
            </>
          );
          const style =
            "mb-3 flex flex-col items-center gap-0.5 " +
            (label === "Settings" ? "border-t border-[#363839] pt-4" : "");
          return href ? (
            <Link
              key={label}
              href={label === "Settings" ? workspace.settings : workspace.home}
              className={style}
              aria-current={label === active ? "page" : undefined}
            >
              {content}
            </Link>
          ) : (
            <div key={label} className={style}>
              {content}
            </div>
          );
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
            <h2 className="mr-auto text-base text-white">
              {projectSettings ? "Project settings" : active}
            </h2>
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
  const settings = useWorkspaceSettings();
  const close = () => drawer.current?.close();

  return (
    <div className="lg:hidden">
      <button
        className={toggleStyle}
        aria-label="Open sidebar"
        aria-haspopup="dialog"
        onClick={() => drawer.current?.showModal()}
      >
        <Menu size={20} />
      </button>
      <dialog
        ref={drawer}
        aria-label="Navigation"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="m-0 h-dvh max-h-none w-[min(300px,88vw)] bg-[#141415] text-[#c8cbcc] backdrop:bg-black/60"
      >
        <div className="flex h-full flex-col font-medium">
          <nav className="flex items-center gap-5 border-b border-[#303031] p-3">
            <Link
              href={workspace.home}
              onClick={close}
              className={settings ? "" : "text-sky-400"}
            >
              Work
            </Link>
            <Link
              href={workspace.settings}
              onClick={close}
              className={settings ? "text-sky-400" : ""}
            >
              Settings
            </Link>
            <button
              className={toggleStyle + " ml-auto"}
              aria-label="Close sidebar"
              onClick={close}
            >
              <X size={20} />
            </button>
          </nav>
          <PanelContent settings={settings} onNavigate={close} />
        </div>
      </dialog>
    </div>
  );
}

function PanelContent({
  settings,
  onNavigate,
}: {
  settings: boolean;
  onNavigate?: () => void;
}) {
  const { active, home, settings: settingsPath } = useWorkspace();
  const segments = useSelectedLayoutSegments();
  const profile =
    !active || segments.length === 1 || segments.at(-1) === "profile";
  const members = segments.at(-1) === "members";
  const highlight = " bg-[#2c2c2d] text-white";
  const list = useContext(ProjectListContext);
  const projects = list && list.slug === active?.slug ? list.projects : [];
  const base = active
    ? "/workspaces/" + encodeURIComponent(active.slug) + "/projects"
    : "";
  const projectLink = active && (
    <Link
      href={base}
      onClick={onNavigate}
      className={
        row + (segments.at(-1) === "projects" ? highlight : " hover:bg-white/5")
      }
    >
      <BriefcaseBusiness size={16} /> Projects
    </Link>
  );
  if (segments[1] === "projects" && segments[3] === "settings") {
    const id = segments[2];
    const project = projects.find((p) => p.id === id);
    return (
      <ProjectPanel
        base={base + "/" + encodeURIComponent(id)}
        name={project?.name}
        code={project?.identifier}
        close={onNavigate}
      />
    );
  }
  if (settings) {
    return (
      <div className="overflow-y-auto px-3">
        <h3 className={heading}>Account</h3>
        <Link
          href={active ? settingsPath + "/profile" : settingsPath}
          onClick={onNavigate}
          aria-current={profile ? "page" : undefined}
          className={row + (profile ? highlight : " hover:bg-white/5")}
        >
          <UserRound size={16} /> Profile
        </Link>
        <h3 className={heading}>Workspace</h3>
        {active && (
          <Link
            href={settingsPath}
            onClick={onNavigate}
            aria-current={!profile && !members ? "page" : undefined}
            className={
              row + (!profile && !members ? highlight : " hover:bg-white/5")
            }
          >
            <Building2 size={16} /> General
          </Link>
        )}
        {active && (
          <Link
            href={settingsPath + "/members"}
            onClick={onNavigate}
            aria-current={members ? "page" : undefined}
            className={row + (members ? highlight : " hover:bg-white/5")}
          >
            <Users size={16} /> Members
          </Link>
        )}
        <div className={row}>
          <Building2 size={16} /> Workspace Governance
        </div>
        {projectLink}
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-1 flex-col overflow-y-auto px-3 pb-3">
        <button
          disabled
          className="my-3 mt-0.5 flex h-8 shrink-0 items-center gap-2 rounded-md border border-[#36393a] bg-[#1f2021] px-3"
        >
          <SquareStack size={16} /> New work item
        </button>
{shortcuts.map(({ label, icon: Icon }) => {
  const href = label === "Home" ? home : null;
  const isActive =
    label === "Home" && (!segments.length || segments.at(-1) === "home");

  if (!href) {
    return (
      <div key={label} className={row}>
        <Icon size={16} />
        {label}
      </div>
    );
  }

  return (
    <Link
      key={label}
      href={href}
      onClick={onNavigate}
      className={
        row +
        (isActive
          ? highlight
          : " hover:bg-white/5")
      }
    >
      <Icon size={16} />
      {label}
    </Link>
  );
})}
        <h3 className={heading}>
          <span className="truncate">{active?.name ?? "Workspace"}</span>{" "}
          <ChevronDown size={14} />
        </h3>
        {projectLink}
        <div className={row}>
          <Ellipsis size={16} /> More
        </div>
        {active && (
          <details open className="group">
            <summary className={heading + " cursor-pointer list-none"}>
              Projects{" "}
              <ChevronDown
                size={14}
                className="-rotate-90 group-open:rotate-0"
              />
            </summary>
{projects.map((p) => {
  const projectBase =
    base + "/" + encodeURIComponent(p.id);

  const isCurrentProject =
    segments[1] === "projects" &&
    segments[2] === p.id;

  const projectItems = [
    {
      label: "Overview",
      icon: ChartNoAxesCombined,
      path: "overview",
    },
    {
      label: "Work items",
      icon: SquareStack,
      path: "issues",
    },
    {
      label: "Views",
      icon: Layers,
      path: "views",
      disabled: true,
    },
    {
      label: "Pages",
      icon: FileText,
      path: "pages",
      disabled: true,
    },
  ];

  return (
    <details
      key={p.id}
      open={isCurrentProject}
      className="group/project mb-1"
    >
      {/* PROJECT NAME */}

      <summary
        className="flex h-8 cursor-pointer list-none items-center gap-2 rounded-lg px-2 text-sm text-zinc-300 transition-colors select-none hover:bg-white/[0.06] [&::-webkit-details-marker]:hidden"
      >
        {/* PROJECT ICON */}

        <span className="grid size-5 shrink-0 place-items-center rounded bg-sky-400/15 text-xs font-medium text-sky-300">
          {p.identifier[0]}
        </span>

        {/* PROJECT TITLE */}

        <span className="min-w-0 flex-1 truncate">
          {p.name}
        </span>

        {/* PROJECT SETTINGS */}

        <Link
          href={`${projectBase}/settings`}
          onClick={(event) => {
            event.stopPropagation();
            onNavigate?.();
          }}
          title="Project settings"
          aria-label={`Settings for ${p.name}`}
          className="rounded p-1 opacity-0 transition hover:bg-white/10 group-hover/project:opacity-100 focus:opacity-100"
        >
          <Settings size={14} />
        </Link>

        {/* ARROW */}

        <ChevronDown
          size={14}
          className="shrink-0 -rotate-90 text-zinc-400 transition-transform duration-200 group-open/project:rotate-0"
        />
      </summary>

      {/* PROJECT SUBMENU */}

      <div className="mt-1 ml-[15px] space-y-0.5 border-l border-white/10 pl-2">
        {projectItems.map(
          ({
            label,
            icon: Icon,
            path,
            disabled,
          }) => {
            const isActive =
              isCurrentProject &&
              segments[3] === path;

            if (disabled) {
              return (
                <div
                  key={path}
                  title="Coming soon"
                  className="flex h-8 cursor-not-allowed items-center gap-2 rounded-lg px-2 text-sm text-zinc-500"
                >
                  <Icon size={16} />

                  {label}
                </div>
              );
            }

            return (
              <Link
                key={path}
                href={`${projectBase}/${path}`}
                onClick={onNavigate}
                aria-current={
                  isActive ? "page" : undefined
                }
                className={
                  row +
                  " text-sm transition-colors" +
                  (isActive
                    ? highlight
                    : " text-zinc-300 hover:bg-white/5")
                }
              >
                <Icon size={16} />

                {label}
              </Link>
            );
          }
        )}
      </div>
    </details>
  );
})}
          </details>
        )}
        <div className="mt-auto flex items-center justify-between px-2 pt-6 pb-1 text-[13px] text-[#afb2b3]">
          Try <ChevronRight size={14} />
        </div>
      </div>
      <div className="border-t border-[#252526] px-3 py-2.5">
        <span className="inline-block rounded-md bg-[#232425] px-2.5 py-1 text-[13px]">
          Business trial ends in 13d
        </span>
      </div>
    </>
  );
}

function ProjectPanel({
  base,
  name,
  code,
  close,
}: {
  base: string;
  name?: string;
  code?: string;
  close?: () => void;
}) {
  const [query, setQuery] = useState("");
  const tab = useSelectedLayoutSegments()[4];
  const selected =
    tab === "states"
      ? "States"
      : tab === "members"
        ? "Members"
        : tab === "labels"
          ? "Labels"
          : "General";
  const groups = [
    {
      title: "",
      links: [
        {
          title: "General",
          icon: Settings,
          path: "/settings#general",
        },
        {
          title: "Members",
          icon: Users,
          path: "/settings/members",
        },
        {
          title: "Project lead",
          icon: UserRound,
          path: "/settings#lead",
        },
        {
          title: "Delete",
          icon: Trash2,
          path: "/settings#delete",
        },
      ],
    },

    {
      title: "Work structure",
      links: [
        {
          title: "States",
          icon: CircleDot,
          path: "/settings/states",
        },
        {
          title: "Labels",
          icon: Tag,
          path: "/settings/labels",
        },
      ],
    },

    {
      title: "Project",
      links: [
        {
          title: "Work items",
          icon: SquareStack,
          path: "/issues",
        },
      ],
    },
  ];
  const filteredGroups = groups
  .map((group) => ({
    ...group,

    links: group.links.filter((link) =>
      link.title
        .toLowerCase()
        .includes(query.toLowerCase().trim())
    ),
  }))
  .filter((group) => group.links.length > 0);
  return (
    <nav className="overflow-y-auto px-3">
{filteredGroups.map((group) => (

  <div
    key={group.title}
    className="border-b border-[#252526] py-3 first:pt-0 last:border-b-0"
  >

    {group.title && (

      <h3 className="mb-2 px-2 text-[13px] font-semibold text-[#afb2b3]">
        {group.title}
      </h3>

    )}

    {group.links.map(({ title, icon: Icon, path }) => (

      <Link
        key={path}
        href={base + path}
        onClick={close}
        className={
          row +
          (title === selected
            ? " bg-[#2c2c2d] text-white"
            : " hover:bg-white/5")
        }
      >

        <Icon size={16} />

        {title}

      </Link>

    ))}

  </div>

))}

{filteredGroups.length === 0 && (

  <p className="p-2 text-sm text-zinc-400">
    No matching settings
  </p>

)}
    </nav>
  );
}
