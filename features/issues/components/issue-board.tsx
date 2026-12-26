"use client";

import {
  useState,
  useTransition,
} from "react";

import Link from "next/link";

import {
  Plus,
  SquareStack,
  CalendarClock,
  CalendarCheck,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import { format, parseISO } from "date-fns";

import { updateIssueState } from "../actions";

import type {
  Issue,
  IssueProject,
} from "../schema";

import {
  StateIcon,
  PriorityIcon,
} from "./issue-icons";

import { IssueMenu } from "./issue-menu";

import { IssueQuickSelect } from "./issue-quick-select";

type Props = {
  slug: string;
  project: IssueProject;
  issues: Issue[];
  onCreate: (stateId: string) => void;
};

const badge =
  "flex items-center gap-1.5 rounded-md border border-white/10 bg-[#202122] px-2 py-1 text-xs text-zinc-300";

export function IssueBoard({
  slug,
  project,
  issues,
  onCreate,
}: Props) {
  const [draggedIssue, setDraggedIssue] =
    useState<Issue | null>(null);

  const [targetState, setTargetState] =
    useState<string | null>(null);

  const [collapsed, setCollapsed] =
    useState<string[]>([]);

  const [error, setError] = useState("");

  const [pending, startTransition] =
    useTransition();

  const base =
    `/workspaces/${encodeURIComponent(slug)}/projects/${project.id}/issues`;

  const columns = project.states.map(
    (state) => ({
      ...state,

      items: issues.filter(
        (issue) => issue.state_id === state.id
      ),
    })
  );

    function toggleColumn(stateId: string) {
    setCollapsed((prev) =>
      prev.includes(stateId)
        ? prev.filter((id) => id !== stateId)
        : [...prev, stateId]
    );
  }

  function clearDrag() {
    setDraggedIssue(null);
    setTargetState(null);
  }

  function handleDrop(stateId: string) {
    if (!draggedIssue || pending) {
      clearDrag();
      return;
    }

    if (draggedIssue.state_id === stateId) {
      clearDrag();
      return;
    }

    const issueId = draggedIssue.id;

    clearDrag();

    setError("");

    startTransition(async () => {
      try {
        const result = await updateIssueState(
          slug,
          project.id,
          issueId,
          stateId
        );

        if ("message" in result) {
          setError(
            result.message ??
              "Ошибка перемещения задачи"
          );
        }
      } catch {
        setError("Ошибка соединения с сервером");
      }
    });
  }


    return (
    <>
      {error && (
        <div className="mx-4 mt-3 rounded-md border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {pending && (
        <div className="px-5 pt-3 text-xs text-sky-400">
          Updating work item...
        </div>
      )}

      <div className="flex min-h-0 flex-1 gap-4 overflow-auto p-4">
        {columns.map((state) => {
          const isCollapsed =
            collapsed.includes(state.id);

          const isTarget =
            targetState === state.id;

          return (
            <section
              key={state.id}
              onDragOver={(event) => {
                if (!draggedIssue) return;

                event.preventDefault();

                setTargetState(state.id);
              }}
              onDrop={(event) => {
                event.preventDefault();

                handleDrop(state.id);
              }}
              className={`flex shrink-0 flex-col rounded-xl border bg-[#191a1a] transition-colors ${
                isCollapsed
                  ? "w-12"
                  : "w-[336px]"
              } ${
                isTarget
                  ? "border-sky-500 bg-sky-500/5"
                  : "border-transparent"
              }`}
            >
              {/* COLLAPSED COLUMN */}

              {isCollapsed ? (
                <button
                  type="button"
                  onClick={() =>
                    toggleColumn(state.id)
                  }
                  className="flex cursor-pointer flex-col items-center gap-3 py-4"
                >
                  <StateIcon
                    group={state.group}
                    color={state.color}
                  />

                  <span className="text-sm [writing-mode:vertical-rl]">
                    {state.name}
                  </span>

                  <span className="text-xs text-zinc-400">
                    {state.items.length}
                  </span>

                  <ChevronsRight size={16} />
                </button>
              ) : (
                <>
                  {/* COLUMN HEADER */}

                  <header className="flex h-12 shrink-0 items-center gap-2 px-3">
                    <StateIcon
                      group={state.group}
                      color={state.color}
                    />

                    <h2 className="text-sm font-medium">
                      {state.name}
                    </h2>

                    <span className="text-xs text-zinc-400">
                      {state.items.length}
                    </span>

                    <button
                      type="button"
                      aria-label="Collapse column"
                      onClick={() =>
                        toggleColumn(state.id)
                      }
                      className="ml-auto rounded p-1 text-zinc-400 hover:bg-white/10"
                    >
                      <ChevronsLeft size={15} />
                    </button>

                    <button
                      type="button"
                      aria-label="Add work item"
                      onClick={() =>
                        onCreate(state.id)
                      }
                      className="rounded p-1 hover:bg-white/10"
                    >
                      <Plus size={16} />
                    </button>
                  </header>

                  {/* CARDS */}

                  <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-2 pb-3">
                    {state.items.map((issue) => (
                      <article
                        key={issue.id}
                        draggable={!pending}
                        onDragStart={(event) => {
                          event.dataTransfer.setData(
                            "text/plain",
                            issue.id
                          );

                          event.dataTransfer.effectAllowed =
                            "move";

                          setDraggedIssue(issue);
                        }}
                        onDragEnd={clearDrag}
                        className={`cursor-grab space-y-3 rounded-xl border border-white/15 bg-[#191a1a] p-3 transition hover:border-white/30 active:cursor-grabbing ${
                          draggedIssue?.id === issue.id
                            ? "opacity-40"
                            : ""
                        }`}
                      >
                        {/* CARD HEADER */}

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <SquareStack
                              size={16}
                              className="text-blue-400"
                            />

                            {project.identifier}-
                            {issue.sequence_id}
                          </div>

                          <IssueMenu
                            slug={slug}
                            projectId={project.id}
                            issue={issue}
                          />
                        </div>

                        {/* TITLE */}

                        <Link
                          href={`${base}?workItem=${issue.id}`}
                          scroll={false}
                          prefetch={false}
                          draggable={false}
                          className="block text-sm font-medium break-words hover:text-sky-400"
                        >
                          {issue.title}
                        </Link>

                        {/* PROPERTIES */}

                        <div className="flex flex-wrap items-center gap-2">
                          <div className={badge}>
                            <StateIcon
                              group={state.group}
                              color={state.color}
                            />

                            {state.name}
                          </div>

                          <div className={badge}>
                            <PriorityIcon
                              priority={issue.priority}
                            />

                            <span className="capitalize">
                              {issue.priority}
                            </span>
                          </div>

                          {/* START DATE */}

                          <div className={badge}>
                            <CalendarClock size={13} />

                            {issue.start_date
                              ? format(
                                  parseISO(
                                    issue.start_date.slice(0, 10)
                                  ),
                                  "MMM dd, yyyy"
                                )
                              : "Start date"}
                          </div>

                          {/* DUE DATE */}

                          <div className={badge}>
                            <CalendarCheck size={13} />

                            {issue.due_date
                              ? format(
                                  parseISO(
                                    issue.due_date.slice(0, 10)
                                  ),
                                  "MMM dd, yyyy"
                                )
                              : "Due date"}
                          </div>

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
                        </div>
                      </article>
                    ))}

                    {/* DROP AREA */}

                    {draggedIssue &&
                      draggedIssue.state_id !== state.id && (
                        <div className="flex min-h-32 items-center justify-center rounded-xl border border-dashed border-white/20 p-4 text-center text-xs text-zinc-400">
                          Drop here to move the work item
                        </div>
                      )}

                    {/* CREATE BUTTON */}

                    <button
                      type="button"
                      onClick={() =>
                        onCreate(state.id)
                      }
                      className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-[13px] text-zinc-300 hover:bg-white/5"
                    >
                      <Plus size={15} />

                      New work item
                    </button>
                  </div>
                </>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}