"use client";

import { useState } from "react";

import Link from "next/link";

import {
  ChevronRight,
  Plus,
  List,
  Settings,
  SquareStack,
  CalendarClock,
  Columns3,
  Calendar,
  Table2,
} from "lucide-react";

import { format, parseISO } from "date-fns";

import { IssueDialog } from "./issue-dialog";

import {
  StateIcon,
  PriorityIcon,

} from "./issue-icons";

import { createIssue } from "../actions";

import type { IssueForm, IssueProject, Issue } from "../schema";
import { IssueMenu } from "./issue-menu";
import { IssueQuickSelect } from "./issue-quick-select";
import { IssueBoard } from "./issue-board";
import { IssueCalendar } from "./issue-calendar";
import { IssueTable } from "./ssue-table";

type Layout =
  | "list"
  | "board"
  | "calendar"
  | "table";

  const layouts = [
  {
    id: "list",
    title: "List Layout",
    icon: List,
  },
  {
    id: "board",
    title: "Kanban Layout",
    icon: Columns3,
  },
  {
    id: "calendar",
    title: "Calendar Layout",
    icon: Calendar,
  },
  {
    id: "table",
    title: "Table Layout",
    icon: Table2,
  },
] as const;

type Props = {
  slug: string;
  project: IssueProject;
  issues: Issue[];
};

const button =
  "cursor-pointer rounded-md bg-sky-500 px-3 py-1.5 text-sm font-medium text-black transition hover:bg-sky-400";

const badge =
  "flex shrink-0 items-center gap-1.5 rounded-md border border-white/10 bg-[#202020] px-2 py-1 text-xs text-zinc-300";

function formatDates(startDate: string | null, dueDate: string | null) {
  if (!startDate && !dueDate) return "";

  const start = startDate ? parseISO(startDate.slice(0, 10)) : null;

  const end = dueDate ? parseISO(dueDate.slice(0, 10)) : null;

  if (start && end) {
    if (format(start, "yyyy-MM") === format(end, "yyyy-MM")) {
      return `${format(start, "MMM dd")} - ${format(end, "dd, yyyy")}`;
    }

    return `${format(start, "MMM dd, yyyy")} - ${format(end, "MMM dd, yyyy")}`;
  }

  if (start) {
    return format(start, "MMM dd, yyyy");
  }

  if (end) {
    return format(end, "MMM dd, yyyy");
  }

  return "";
}

export function IssueList({ slug, project, issues }: Props) {
  const [open, setOpen] = useState(false);

  const [layout, setLayout] =
  useState<Layout>("list");

  const [selectedStateId, setSelectedStateId] = useState<string | undefined>(
    undefined,
  );

  const [collapsedStates, setCollapsedStates] = useState<string[]>([]);

  function openCreateDialog(stateId?: string) {
    setSelectedStateId(stateId);

    setOpen(true);
  }

  function toggleState(stateId: string) {
    setCollapsedStates((prev) => {
      if (prev.includes(stateId)) {
        return prev.filter((id) => id !== stateId);
      }

      return [...prev, stateId];
    });
  }

  const base = `/workspaces/${encodeURIComponent(slug)}/projects/${project.id}`;

  async function handleCreate(data: IssueForm) {
    const result = await createIssue(slug, data);

    if ("message" in result) {
      throw new Error(result.message ?? "Ошибка создания задачи");
    }
  }

  const groupedIssues = project.states.map((state) => ({
    ...state,

    items: issues.filter((issue) => issue.state_id === state.id),
  }));

  return (
    <>
      {/* HEADER */}

      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-white/10 px-5 text-[13px]">
        <Link
          href={`${base}/overview`}
          className="truncate text-zinc-400 hover:text-white"
        >
          {project.name}
        </Link>

        <ChevronRight size={14} className="text-zinc-500" />

        <SquareStack size={16} />

        <h1 className="shrink-0 font-medium">Work items</h1>

        {issues.length > 0 && (
          <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-xs text-sky-400">
            {issues.length}
          </span>
        )}

        <div className="ml-auto flex items-center gap-3">
{/* LAYOUT SWITCHER */}

<div className="flex items-center gap-0.5 rounded-lg bg-[#242526] p-0.5">
  {layouts.map(
    ({ id, title, icon: Icon }) => (
      <button
        key={id}
        type="button"
        title={title}
        aria-label={title}
        aria-pressed={layout === id}
        onClick={() => setLayout(id)}
        className={`flex size-7 cursor-pointer items-center justify-center rounded-md transition ${
          layout === id
            ? "bg-[#191a1a] text-white ring-1 ring-white/15"
            : "text-zinc-400 hover:bg-white/5 hover:text-white"
        }`}
      >
        <Icon size={16} />
      </button>
    )
  )}
</div>

          <button
            type="button"
            onClick={() => openCreateDialog()}
            className={button}
          >
            Add work item
          </button>

          <Link
            href={`${base}/settings`}
            title="Project settings"
            className="rounded-md p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <Settings size={16} />
          </Link>
        </div>
      </header>

      {/* CONTENT */}
      {layout === "list" && (
      <div className="min-h-0 flex-1 overflow-y-auto">
        {groupedIssues.map((state) => {
          const isCollapsed = collapsedStates.includes(state.id);

          return (
            <section key={state.id} className="border-b border-white/10">
              {/* STATE HEADER */}

              <div className="flex min-h-12 items-center gap-2 bg-[#191a1a] px-5">
                <button
                  type="button"
                  aria-expanded={!isCollapsed}
                  onClick={() => toggleState(state.id)}
                  className="flex flex-1 cursor-pointer items-center gap-2 py-3 text-left"
                >
                  <StateIcon group={state.group} color={state.color} />

                  <span className="text-sm font-medium text-zinc-200">
                    {state.name}
                  </span>

                  <span className="text-[13px] text-zinc-400">
                    {state.items.length}
                  </span>

                  <ChevronRight
                    size={14}
                    className={`text-zinc-500 transition-transform ${
                      isCollapsed ? "" : "rotate-90"
                    }`}
                  />
                </button>

                {/* ADD BUTTON */}

                <button
                  type="button"
                  title={`Add work item to ${state.name}`}
                  onClick={() => openCreateDialog(state.id)}
                  className="cursor-pointer rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <Plus size={17} />
                </button>
              </div>

              {/* STATE ITEMS */}

              {!isCollapsed && (
                <>
                  <ul>
                    {state.items.map((issue) => {
                      const dates = formatDates(
                        issue.start_date,
                        issue.due_date,
                      );

                      return (
                        <li
                          key={issue.id}
                          className="flex min-h-12 flex-wrap items-center gap-2 border-t border-white/10 px-5 py-2 text-[13px] hover:bg-white/[0.025]"
                        >
                          {/* ICON */}

                          <SquareStack
                            size={16}
                            className="rounded bg-blue-500/20 p-0.5 text-blue-400"
                          />

                          {/* ISSUE ID */}

                          <span className="mr-3 text-xs text-zinc-400">
                            {project.identifier}-{issue.sequence_id}
                          </span>

                          {/* TITLE */}

                          <Link
                            href={`${base}/issues?workItem=${issue.id}`}
                            scroll={false}
                            prefetch={false}
                            className="mr-auto min-w-0 flex-1 cursor-pointer truncate text-zinc-200 transition hover:text-sky-400"
                          >
                            {issue.title}
                          </Link>

                          {/* STATE */}

                          <div className={badge}>
                            <StateIcon
                              group={state.group}
                              color={state.color}
                            />

                            {state.name}
                          </div>

                          {/* PRIORITY */}

                          <div className={badge}>
                            <PriorityIcon priority={issue.priority} />

                            <span className="capitalize">{issue.priority}</span>
                          </div>

                          {/* DATES */}

                          {dates && (
                            <div className={badge}>
                              <CalendarClock size={14} />

                              {dates}
                            </div>
                          )}

{/* ASSIGNEES */}

<IssueQuickSelect
  slug={slug}
  projectId={project.id}
  issueId={issue.id}
  type="assignee"
  options={project.members}
  selectedIds={issue.assignees.flatMap(
    (item) =>
      item.user_id ??
      item.user?.id ??
      item.id ??
      []
  )}
/>

{/* LABELS */}

<IssueQuickSelect
  slug={slug}
  projectId={project.id}
  issueId={issue.id}
  type="label"
  options={project.labels}
  selectedIds={issue.labels.flatMap(
    (item) =>
      item.label_id ??
      item.id ??
      []
  )}
/>
                          {/* ISSUE MENU */}

                          <IssueMenu
                            slug={slug}
                            projectId={project.id}
                            issue={issue}
                          />
                        </li>
                      );
                    })}
                  </ul>

                  {/* NEW WORK ITEM */}

                  <button
                    type="button"
                    onClick={() => openCreateDialog(state.id)}
                    className="flex min-h-11 w-full cursor-pointer items-center gap-2 border-t border-white/10 px-5 text-[13px] text-zinc-300 hover:bg-white/5"
                  >
                    <Plus size={15} />
                    New work item
                  </button>
                </>
              )}
            </section>
          );
        })}

        {groupedIssues.length === 0 && (
          <div className="p-5 text-sm text-zinc-400">
            No project states found.
            <Link
              href={`${base}/settings/states`}
              className="ml-2 text-sky-400"
            >
              Configure states
            </Link>
          </div>
        )}
      </div>
      )}

      {/* KANBAN */}

{layout === "board" && (
  <IssueBoard
    slug={slug}
    project={project}
    issues={issues}
    onCreate={openCreateDialog}
  />
)}

{/* CALENDAR */}

{layout === "calendar" && (
  <IssueCalendar
    slug={slug}
    project={project}
    issues={issues}
  />
)}

{/* TABLE */}

{layout === "table" && (
  <IssueTable
    slug={slug}
    project={project}
    issues={issues}
    onCreate={() => openCreateDialog()}
  />
)}

      {/* CREATE ISSUE DIALOG */}

      {open && (
        <IssueDialog
          projects={[project]}
          defaultStateId={selectedStateId}
          onClose={() => {
            setOpen(false);
            setSelectedStateId(undefined);
          }}
          onSave={handleCreate}
        />
      )}
    </>
  );
}
