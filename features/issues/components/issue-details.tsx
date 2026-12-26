"use client";

import { useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowRight,
  Maximize2,
  Minimize2,
  SquareStack,
  Trash2,
  Network,
  CircleDot,
  ChartNoAxesColumn,
  CalendarClock,
  CalendarCheck,
  Users,
  Tag,
} from "lucide-react";

import { updateIssue, deleteIssue } from "../actions";

import { updateIssueSchema, priorities } from "../schema";

import type { Issue, IssueProject, UpdateIssueForm, Priority } from "../schema";

import {
  StateIcon,
  PriorityIcon,
  MemberAvatar,
  LabelIcon,
} from "./issue-icons";

import { IssueSelect } from "./issue-select";

import { IssueDatePicker } from "./issue-date-picker";

type Props = {
  slug: string;

  project: IssueProject;

  issue: Issue;
  attachments: React.ReactNode;
  children: React.ReactNode;

};

function getInitialValues(issue: Issue): UpdateIssueForm {
  return {
    title: issue.title,

    description: issue.description ?? "",

    state_id: issue.state_id,

    priority: issue.priority,

    start_date: issue.start_date?.slice(0, 10) ?? "",

    due_date: issue.due_date?.slice(0, 10) ?? "",

    parent_id: issue.parent_id ?? "",

    assignee_ids: issue.assignees.flatMap(
      (assignee) => assignee.user_id ?? assignee.user?.id ?? assignee.id ?? [],
    ),

    label_ids: issue.labels.flatMap(
      (label) => label.label_id ?? label.id ?? [],
    ),
  };
}

export function IssueDetails({ slug, project, issue, attachments, children }: Props) {
  const router = useRouter();

  const titleRef = useRef<HTMLDivElement>(null);

  const [expanded, setExpanded] = useState(false);

  const [deleting, setDeleting] = useState(false);

  const [initialValues] = useState(() => getInitialValues(issue));

  const path = `/workspaces/${encodeURIComponent(slug)}/projects/${project.id}/issues`;

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdateIssueForm>({
    resolver: zodResolver(updateIssueSchema),

    defaultValues: initialValues,
  });

  const stateId = useWatch({
    control,
    name: "state_id",
  });

  const priority = useWatch({
    control,
    name: "priority",
  });

  const startDate = useWatch({
    control,
    name: "start_date",
  });

  const dueDate = useWatch({
    control,
    name: "due_date",
  });

  const parentId = useWatch({
    control,
    name: "parent_id",
  });

  const selectedAssignees = useWatch({
    control,
    name: "assignee_ids",
  });

  const selectedLabels = useWatch({
    control,
    name: "label_ids",
  });

  const pending = isSubmitting || deleting;

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  function close() {
    if (pending) return;

    router.replace(path, {
      scroll: false,
    });
  }

  function toggleAssignee(userId: string) {
    const isSelected = selectedAssignees.includes(userId);

    const next = isSelected
      ? selectedAssignees.filter((id) => id !== userId)
      : [...selectedAssignees, userId];

    setValue("assignee_ids", next, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function toggleLabel(labelId: string) {
    const isSelected = selectedLabels.includes(labelId);

    const next = isSelected
      ? selectedLabels.filter((id) => id !== labelId)
      : [...selectedLabels, labelId];

    setValue("label_ids", next, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  async function handleUpdate(data: UpdateIssueForm) {
    const result = await updateIssue(
      slug,
      project.id,
      issue.id,
      data,
      initialValues,
    );

    if (result?.message) {
      setError("root", {
        message: result.message,
      });
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(`Удалить задачу "${issue.title}"?`);

    if (!confirmed) return;

    setDeleting(true);

    try {
      const result = await deleteIssue(slug, project.id, issue.id);

      if (result?.message) {
        setError("root", {
          message: result.message,
        });
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/30"
      onClick={close}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          close();
        }
      }}
    >
      <div
        ref={titleRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Work item details"
        onClick={(event) => event.stopPropagation()}
        className={`flex h-full w-full flex-col overflow-hidden border-l border-white/10 bg-[#141415] text-zinc-200 shadow-2xl outline-none ${
          expanded ? "max-w-full" : "max-w-[1024px]"
        }`}
      >
        {/* HEADER */}

        <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={close}
              disabled={pending}
              aria-label="Close"
              className="cursor-pointer rounded-md p-1.5 hover:bg-white/10"
            >
              <ArrowRight size={18} />
            </button>

            <button
              type="button"
              aria-label="Resize panel"
              onClick={() => setExpanded(!expanded)}
              className="cursor-pointer rounded-md p-1.5 hover:bg-white/10"
            >
              {expanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>
          </div>

          <button
            type="button"
            disabled={pending}
            onClick={handleDelete}
            className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50"
          >
            <Trash2 size={16} />

            {deleting ? "Deleting..." : "Delete"}
          </button>
        </header>

        {/* FORM */}

        <form
          onSubmit={handleSubmit(handleUpdate)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <fieldset
            disabled={pending}
            className="min-h-0 min-w-0 flex-1 overflow-y-auto px-6 py-8 md:px-10"
          >
            {/* ISSUE ID */}

            <div className="mb-5 flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-md bg-blue-500/20 px-2 py-1 text-xs text-blue-400">
                <SquareStack size={15} />
                Task
              </div>

              <span className="text-xs text-zinc-400">
                {project.identifier}-{issue.sequence_id}
              </span>
            </div>

            {/* TITLE */}

            <input
              {...register("title")}
              placeholder="Work item title"
              className="mb-3 w-full bg-transparent text-2xl font-semibold text-zinc-100 outline-none placeholder:text-zinc-600"
            />

            {errors.title && (
              <p className="mb-3 text-xs text-red-400">
                {errors.title.message}
              </p>
            )}

            {/* MAIN PROPERTIES */}

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {/* STATE */}

              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
                  <CircleDot size={14} />
                  State
                </div>

                <IssueSelect
                  value={stateId}
                  placeholder="Select state"
                  onChange={(id) =>
                    setValue("state_id", id, {
                      shouldValidate: true,
                    })
                  }
                  items={project.states.map((state) => ({
                    id: state.id,

                    name: state.name,

                    icon: <StateIcon group={state.group} color={state.color} />,
                  }))}
                />

                {errors.state_id && (
                  <p className="text-xs text-red-400">
                    {errors.state_id.message}
                  </p>
                )}
              </div>

              {/* PRIORITY */}

              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
                  <ChartNoAxesColumn size={14} />
                  Priority
                </div>

                <IssueSelect
                  value={priority}
                  searchable={false}
                  placeholder="Priority"
                  onChange={(id) => setValue("priority", id as Priority)}
                  items={[...priorities].reverse().map((item) => ({
                    id: item,

                    name: item.charAt(0).toUpperCase() + item.slice(1),

                    icon: <PriorityIcon priority={item} />,
                  }))}
                />
              </div>

              {/* ASSIGNEES */}

              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
                  <Users size={14} />
                  Assignees
                </div>

                <IssueSelect
                  multiple
                  value={selectedAssignees}
                  placeholder="Add assignees"
                  searchPlaceholder="Search members..."
                  onChange={toggleAssignee}
                  items={project.members.map((member) => ({
                    id: member.id,

                    name: member.name,

                    icon: <MemberAvatar name={member.name} />,
                  }))}
                />

                {errors.assignee_ids && (
                  <p className="mt-1 text-xs text-red-400">
                    Проверьте выбранных исполнителей
                  </p>
                )}
              </div>

              {/* START DATE */}

              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
                  <CalendarClock size={14} />
                  Start date
                </div>

                <IssueDatePicker
                  value={startDate}
                  placeholder="Start date"
                  onChange={(date) =>
                    setValue("start_date", date, {
                      shouldValidate: true,
                    })
                  }
                />
              </div>

              {/* DUE DATE */}

              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
                  <CalendarCheck size={14} />
                  Due date
                </div>

                <IssueDatePicker
                  value={dueDate}
                  minDate={startDate}
                  placeholder="Due date"
                  onChange={(date) =>
                    setValue("due_date", date, {
                      shouldValidate: true,
                    })
                  }
                />

                {errors.due_date && (
                  <p className="mt-2 text-xs text-red-400">
                    {errors.due_date.message}
                  </p>
                )}
              </div>
            </div>

            {/* DESCRIPTION */}

            <div className="mt-8">
              <textarea
                {...register("description")}
                placeholder="Click to add description"
                className="min-h-36 w-full resize-y rounded-md bg-transparent p-2 text-[15px] leading-6 text-zinc-200 outline-none placeholder:text-zinc-500 focus:ring-1 focus:ring-white/10"
              />
            </div>

            {attachments}

            {/* PROPERTIES */}

            <div className="mt-8 border-t border-white/10 pt-6">
              <h3 className="mb-6 text-sm font-semibold">Properties</h3>

              {/* PARENT */}

              <div className="grid grid-cols-[130px_minmax(0,1fr)] items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-zinc-400">
                  <Network size={16} />
                  Parent
                </div>

                <IssueSelect
                  value={parentId}
                  placeholder="Add parent"
                  searchPlaceholder="Search work items..."
                  onChange={(id) => setValue("parent_id", id)}
                  items={[
                    ...(parentId
                      ? [
                          {
                            id: "",
                            name: "Remove parent",
                          },
                        ]
                      : []),

                    ...project.issues
                      .filter((item) => item.id !== issue.id)
                      .map((item) => ({
                        id: item.id,

                        name: `${project.identifier}-${item.sequence_id} ${item.title}`,

                        icon: (
                          <SquareStack size={15} className="text-blue-400" />
                        ),
                      })),
                  ]}
                />
              </div>

              {/* LABELS */}

              <div className="mt-4 grid grid-cols-[130px_minmax(0,1fr)] items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-zinc-400">
                  <Tag size={16} />
                  Labels
                </div>

                <div className="min-w-0">
                  <IssueSelect
                    multiple
                    value={selectedLabels}
                    placeholder="Add labels"
                    searchPlaceholder="Search labels..."
                    onChange={toggleLabel}
                    items={project.labels.map((label) => ({
                      id: label.id,

                      name: label.name,

                      icon: <LabelIcon color={label.color} />,
                    }))}
                  />

                  {errors.label_ids && (
                    <p className="mt-1 text-xs text-red-400">
                      Проверьте выбранные метки
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* SELECTED LABELS */}

            {selectedLabels.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 sm:ml-[146px]">
                {project.labels
                  .filter((label) => selectedLabels.includes(label.id))
                  .map((label) => (
                    <button
                      key={label.id}
                      type="button"
                      onClick={() => toggleLabel(label.id)}
                      title={`Remove ${label.name}`}
                      className="flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-[#202122] px-2 py-1 text-xs transition hover:bg-white/10"
                    >
                      <LabelIcon color={label.color} />

                      <span>{label.name}</span>

                      <span className="ml-1 text-zinc-500">×</span>
                    </button>
                  ))}
              </div>
            )}

            {/* CREATED DATE */}

            <div className="mt-10 space-y-2 text-xs text-zinc-500">
              <p>Created at {issue.created_at.slice(0, 10)}</p>

              <p>Updated at {issue.updated_at.slice(0, 10)}</p>
            </div>
            {children}
          </fieldset>

          {/* ERROR */}

          {errors.root?.message && (
            <div className="mx-5 mb-3 rounded-md border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {errors.root.message}
            </div>
          )}

          {/* FOOTER */}

          <footer className="flex shrink-0 items-center justify-end gap-3 border-t border-white/10 p-4">
            <button
              type="button"
              onClick={close}
              disabled={pending}
              className="cursor-pointer rounded-md border border-white/10 bg-[#202122] px-4 py-2 text-sm hover:bg-white/10"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={pending}
              className="cursor-pointer rounded-md bg-sky-500 px-4 py-2 text-sm font-medium text-black hover:bg-sky-400 disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save changes"}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
