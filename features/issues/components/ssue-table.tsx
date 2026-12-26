"use client";

import Link from "next/link";

import {
  SquareStack,
  CircleDot,
  ChartNoAxesColumn,
  Users,
  Tag,
  Plus,
  CalendarClock,
} from "lucide-react";

import { StateIcon, PriorityIcon } from "./issue-icons";

import { IssueMenu } from "./issue-menu";

import { IssueQuickSelect } from "./issue-quick-select";

import type { Issue, IssueProject } from "../schema";

type Props = {
  slug: string;
  project: IssueProject;
  issues: Issue[];
  onCreate: () => void;
};

const cell = "border-r border-white/5 px-5 py-3 text-[13px]";

const headers = [
  {
    name: "Work items",
    icon: SquareStack,
  },
  {
    name: "State",
    icon: CircleDot,
  },
  {
    name: "Priority",
    icon: ChartNoAxesColumn,
  },
  {
    name: "Assignees",
    icon: Users,
  },
  {
    name: "Labels",
    icon: Tag,
  },
  {
    name: "Due date",
    icon: CalendarClock,
  },
];

export function IssueTable({ slug, project, issues, onCreate }: Props) {
  const base = `/workspaces/${encodeURIComponent(slug)}/projects/${project.id}/issues`;

  return (
    <>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full min-w-[1100px] border-collapse text-left">
          {/* TABLE HEADER */}

          <thead className="sticky top-0 z-10 bg-[#191a1a]">
            <tr className="border-b border-white/10">
              {headers.map(({ name, icon: Icon }) => (
                <th key={name} className={`${cell} font-medium text-zinc-300`}>
                  <div className="flex items-center gap-2">
                    <Icon size={15} className="text-zinc-400" />

                    {name}
                  </div>
                </th>
              ))}

              <th className="w-14" />
            </tr>
          </thead>

          {/* TABLE BODY */}

          <tbody>
            {issues.map((issue) => {
              const state = project.states.find(
                (item) => item.id === issue.state_id,
              );

              return (
                <tr
                  key={issue.id}
                  className="border-b border-white/10 transition hover:bg-white/[0.03]"
                >
                  {/* WORK ITEM */}

                  <td className={`${cell} min-w-80`}>
                    <Link
                      href={`${base}?workItem=${issue.id}`}
                      scroll={false}
                      prefetch={false}
                      className="flex items-center gap-3 hover:text-sky-400"
                    >
                      <SquareStack
                        size={16}
                        className="shrink-0 text-blue-400"
                      />

                      <span className="shrink-0 text-xs text-zinc-400">
                        {project.identifier}-{issue.sequence_id}
                      </span>

                      <span className="max-w-64 truncate">{issue.title}</span>
                    </Link>
                  </td>

                  {/* STATE */}

                  <td className={cell}>
                    {state && (
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <StateIcon group={state.group} color={state.color} />

                        {state.name}
                      </div>
                    )}
                  </td>

                  {/* PRIORITY */}

                  <td className={cell}>
                    <div className="flex items-center gap-2">
                      <PriorityIcon priority={issue.priority} />

                      <span className="capitalize">{issue.priority}</span>
                    </div>
                  </td>

                  {/* ASSIGNEES */}

                  <td className={cell}>
                    <IssueQuickSelect
                      slug={slug}
                      projectId={project.id}
                      issueId={issue.id}
                      type="assignee"
                      options={project.members}
                      selectedIds={issue.assignees.flatMap(
                        (item) =>
                          item.user_id ?? item.user?.id ?? item.id ?? [],
                      )}
                    />
                  </td>

                  {/* LABELS */}

                  <td className={cell}>
                    <IssueQuickSelect
                      slug={slug}
                      projectId={project.id}
                      issueId={issue.id}
                      type="label"
                      options={project.labels}
                      selectedIds={issue.labels.flatMap(
                        (item) => item.label_id ?? item.id ?? [],
                      )}
                    />
                  </td>

                  {/* DUE DATE */}

                  <td className={cell}>
                    <span className="whitespace-nowrap text-zinc-400">
                      {issue.due_date?.slice(0, 10) ?? "Due date"}
                    </span>
                  </td>

                  {/* MENU */}

                  <td className="px-3">
                    <IssueMenu
                      slug={slug}
                      projectId={project.id}
                      issue={issue}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ADD WORK ITEM */}

      <button
        type="button"
        onClick={onCreate}
        className="flex h-11 shrink-0 cursor-pointer items-center gap-2 border-t border-white/10 px-5 text-sm text-zinc-300 hover:bg-white/5"
      >
        <Plus size={15} />
        Add work item
      </button>
    </>
  );
}
