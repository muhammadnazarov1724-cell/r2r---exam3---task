"use client";

import { useState } from "react";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { IssueSelect } from "./issue-select";

import { IssueDatePicker } from "./issue-date-picker";

import {
  StateIcon,
  PriorityIcon,
  MemberAvatar,
  LabelIcon,
} from "./issue-icons";

import type { Priority } from "../schema";

import {
  X,
  CircleDot,
  ChartNoAxesColumn,
  Users,
  CalendarClock,
  CalendarCheck,
  Tag,
  Network,
  ChevronRight,
  ChevronDown,
  SquareStack,
  Maximize2,
  Minimize2,
} from "lucide-react";

import { issueFormSchema } from "../schema";

import type { IssueForm, IssueProject } from "../schema";

type Props = {
  projects: IssueProject[];

  defaultStateId?: string;

  onClose: () => void;

  onSave: (
    data: IssueForm
  ) => void | Promise<void>;
};

const row =
  "grid min-h-10 grid-cols-[120px_minmax(0,1fr)] items-center gap-2 text-[13px]";

const label = "flex items-center gap-2 text-zinc-300";

function getDefaults(
  project: IssueProject,
  defaultStateId?: string
): IssueForm {
  return {
    project_id: project.id,

    title: "",

    description: "",

    state_id:
      defaultStateId ??
      project.states.find(
        (state) => state.is_default
      )?.id ??
      project.states[0]?.id ??
      "",

    priority: "none",

    assignee_ids: [],

    label_ids: [],

    start_date: "",

    due_date: "",

    parent_id: "",
  };
}

export function IssueDialog({
  projects,
  defaultStateId,
  onClose,
  onSave,
}: Props) {
  const [createMore, setCreateMore] = useState(false);

  const [expanded, setExpanded] = useState(false);

  const [propertiesOpen, setPropertiesOpen] = useState(true);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<IssueForm>({
    resolver: zodResolver(issueFormSchema),

    defaultValues: getDefaults(
  projects[0],
  defaultStateId
),
  });

  const projectId = useWatch({
    control,
    name: "project_id",
  });

  const selectedMembers = useWatch({
    control,
    name: "assignee_ids",
  });

  const selectedLabels = useWatch({
    control,
    name: "label_ids",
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

  const priorityOptions: Priority[] = [
    "urgent",
    "high",
    "medium",
    "low",
    "none",
  ];

  const project = projects.find((item) => item.id === projectId) ?? projects[0];

  function changeProject(id: string) {
    const nextProject = projects.find((item) => item.id === id);

    if (!nextProject) return;

    setValue("project_id", id);

    setValue("state_id", getDefaults(nextProject).state_id);

    setValue("assignee_ids", []);

    setValue("label_ids", []);

    setValue("parent_id", "");
  }

  function toggleMember(id: string) {
    const next = selectedMembers.includes(id)
      ? selectedMembers.filter((item) => item !== id)
      : [...selectedMembers, id];

    setValue("assignee_ids", next);
  }

  function toggleLabel(id: string) {
    const next = selectedLabels.includes(id)
      ? selectedLabels.filter((item) => item !== id)
      : [...selectedLabels, id];

    setValue("label_ids", next);
  }

  async function submit(data: IssueForm) {
    try {
      if (!data.state_id) {
        setError("root", {
          message: "Выберите статус задачи",
        });

        return;
      }

      await onSave(data);

      if (createMore) {
        reset(getDefaults(project, defaultStateId));
      } else {
        onClose();
      }
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Не удалось сохранить задачу",
      });
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Create work item"
        onSubmit={handleSubmit(submit)}
        className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#141414] shadow-2xl ${
          expanded ? "max-w-[1400px]" : "max-w-[1000px]"
        }`}
      >
        {/* HEADER */}

        <header className="flex items-center justify-between p-4">
          <h2 className="text-xl font-semibold text-zinc-100">
            Create work item
          </h2>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Resize dialog"
              onClick={() => setExpanded(!expanded)}
              className="text-zinc-400 hover:text-white"
            >
              {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="text-zinc-400 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* CONTENT */}

        <div className="grid gap-5 overflow-y-auto px-4 pb-4 md:grid-cols-[1fr_380px]">
          {/* LEFT SIDE */}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {/* PROJECT */}

              <IssueSelect
                compact
                value={projectId}
                placeholder="Select project"
                searchPlaceholder="Search projects..."
                onChange={changeProject}
                items={projects.map((item) => ({
                  id: item.id,
                  name: item.name,
                  icon: (
                    <span className="flex size-4 shrink-0 items-center justify-center rounded bg-sky-500/20 text-[10px] font-medium text-sky-400">
                      {item.name.charAt(0).toUpperCase()}
                    </span>
                  ),
                }))}
              />

              <ChevronRight size={14} className="text-zinc-500" />

              {/* TYPE */}

              <div className="flex items-center gap-1.5 rounded-md border border-white/10 bg-[#202020] px-2 py-1 text-xs">
                <SquareStack size={14} className="text-blue-400" />
                Task
              </div>
            </div>

            {/* TITLE */}

            <input
              {...register("title")}
              autoFocus
              placeholder="Title"
              className="mt-5 w-full bg-transparent text-xl font-medium text-white outline-none placeholder:text-zinc-500"
            />

            {errors.title && (
              <p className="mt-2 text-xs text-red-400">
                {errors.title.message}
              </p>
            )}

            {/* DESCRIPTION */}

            <textarea
              {...register("description")}
              placeholder="Describe your work item..."
              className="mt-4 min-h-[220px] w-full resize-none bg-transparent text-[15px] text-zinc-200 outline-none placeholder:text-zinc-500"
            />
          </div>

          {/* RIGHT SIDE */}

          <div className="rounded-xl border border-white/5 bg-[#1a1a1a] p-4">
            <button
              type="button"
              onClick={() => setPropertiesOpen(!propertiesOpen)}
              className="flex w-full items-center justify-between py-2 text-xs font-semibold"
            >
              Properties
              <ChevronDown
                size={15}
                className={`transition ${propertiesOpen ? "" : "-rotate-90"}`}
              />
            </button>

            {propertiesOpen && (
              <div className="mt-2">
                {/* STATE */}

                <div className={row}>
                  <div className={label}>
                    <CircleDot size={16} />
                    State
                  </div>

                  <IssueSelect
                    value={stateId}
                    placeholder="Select state"
                    searchPlaceholder="Search states..."
                    onChange={(id) =>
                      setValue("state_id", id, {
                        shouldValidate: true,
                      })
                    }
                    items={project.states.map((state) => ({
                      id: state.id,
                      name: state.name,
                      icon: (
                        <StateIcon group={state.group} color={state.color} />
                      ),
                    }))}
                  />
                </div>

                {/* PRIORITY */}

                <div className={row}>
                  <div className={label}>
                    <ChartNoAxesColumn size={16} />
                    Priority
                  </div>

                  <IssueSelect
                    value={priority}
                    searchable={false}
                    placeholder="Priority"
                    onChange={(id) => setValue("priority", id as Priority)}
                    items={priorityOptions.map((item) => ({
                      id: item,
                      name: item.charAt(0).toUpperCase() + item.slice(1),
                      icon: <PriorityIcon priority={item} />,
                    }))}
                  />
                </div>

                {/* ASSIGNEES */}

                <div className={row}>
                  <div className={label}>
                    <Users size={16} />
                    Assignees
                  </div>

                  <IssueSelect
                    multiple
                    value={selectedMembers}
                    placeholder="Add assignees"
                    searchPlaceholder="Search members..."
                    onChange={toggleMember}
                    items={project.members.map((member) => ({
                      id: member.id,
                      name: member.name,
                      icon: <MemberAvatar name={member.name} />,
                    }))}
                  />
                </div>

                {/* START DATE */}

                <div className={row}>
                  <div className={label}>
                    <CalendarClock size={16} />
                    Start date
                  </div>

                  <IssueDatePicker
                    value={startDate}
                    placeholder="Add start date"
                    onChange={(date) => {
                      setValue("start_date", date, {
                        shouldValidate: true,
                      });

                      if (date && dueDate && dueDate < date) {
                        setValue("due_date", "", {
                          shouldValidate: true,
                        });
                      }
                    }}
                  />
                </div>

                {/* DUE DATE */}

                <div className={row}>
                  <div className={label}>
                    <CalendarCheck size={16} />
                    Due date
                  </div>

                  <IssueDatePicker
                    value={dueDate}
                    minDate={startDate}
                    placeholder="Add due date"
                    onChange={(date) =>
                      setValue("due_date", date, {
                        shouldValidate: true,
                      })
                    }
                  />
                </div>

                {errors.due_date && (
                  <p className="text-xs text-red-400">
                    {errors.due_date.message}
                  </p>
                )}

                {/* LABELS */}

                <div className={row}>
                  <div className={label}>
                    <Tag size={16} />
                    Labels
                  </div>

                  <IssueSelect
                    multiple
                    value={selectedLabels}
                    placeholder="Add labels"
                    searchPlaceholder="Search labels..."
                    onChange={toggleLabel}
                    items={project.labels.map((item) => ({
                      id: item.id,
                      name: item.name,
                      icon: <LabelIcon color={item.color} />,
                    }))}
                  />
                </div>

                {/* PARENT */}

                <div className={row}>
                  <div className={label}>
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

                      ...project.issues.map((issue) => ({
                        id: issue.id,

                        name: `${project.identifier}-${issue.sequence_id} ${issue.title}`,

                        icon: (
                          <SquareStack
                            size={15}
                            className="shrink-0 text-blue-400"
                          />
                        ),
                      })),
                    ]}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {Object.keys(errors).length > 0 && (
          <p className="px-4 pb-3 text-sm text-red-400">
            {errors.root?.message ?? "Проверьте заполненные поля"}
          </p>
        )}

        {/* FOOTER */}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 p-4">
          <button
            type="button"
            role="switch"
            aria-checked={createMore}
            onClick={() => setCreateMore(!createMore)}
            className="flex items-center gap-2 text-xs text-zinc-400"
          >
            <div
              className={`flex h-4 w-7 items-center rounded-full p-0.5 transition ${
                createMore ? "bg-sky-500" : "bg-zinc-600"
              }`}
            >
              <div
                className={`size-3 rounded-full bg-white transition-transform ${
                  createMore ? "translate-x-3" : ""
                }`}
              />
            </div>
            Create more
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-white/10 bg-[#202020] px-3 py-1.5 text-sm hover:bg-white/10"
            >
              Cancel
            </button>

 <button
  type="submit"
  disabled={isSubmitting}
  className="cursor-pointer rounded-md bg-sky-500 px-3 py-1.5 text-sm font-medium text-black transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
>
  {isSubmitting ? "Saving..." : "Create work item"}
</button>
          </div>
        </footer>
      </form>
    </div>
  );
}
