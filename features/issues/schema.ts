import { z } from "zod";

export const priorities = ["none", "low", "medium", "high", "urgent"] as const;

export const prioritySchema = z.enum(priorities);

export const issueSchema = z.object({
  id: z.string(),

  workspace_id: z.string(),

  project_id: z.string(),

  sequence_id: z.number(),

  title: z.string(),

  description: z.string().nullable(),

  state_id: z.string(),

  priority: prioritySchema,

  parent_id: z.string().nullable(),

  start_date: z.string().nullable(),

  due_date: z.string().nullable(),

  created_at: z.string(),

  updated_at: z.string(),

  assignees: z
    .array(
      z.object({
        id: z.string().optional(),
        user_id: z.string().optional(),
        display_name: z.string().optional(),
        user: z
          .object({
            id: z.string().optional(),
            display_name: z.string().optional(),
          })
          .optional(),
      }),
    )
    .optional()
    .default([]),

  labels: z
    .array(
      z.object({
        id: z.string().optional(),
        label_id: z.string().optional(),
        name: z.string().optional(),
        color: z.string().optional(),
      }),
    )
    .optional()
    .default([]),
});

export const issuesResponseSchema = z.object({
  data: z.array(issueSchema),

  next_cursor: z.string().nullish(),
});

export const issueFormSchema = z
  .object({
    project_id: z.uuid("Выберите проект"),

    title: z
      .string()
      .trim()
      .min(1, "Введите название задачи")
      .max(500, "Максимум 500 символов"),

    description: z.string(),

    state_id: z.uuid().or(z.literal("")),

    priority: prioritySchema,

    assignee_ids: z.array(z.uuid()),

    label_ids: z.array(z.uuid()),

    start_date: z.iso.date().or(z.literal("")),

    due_date: z.iso.date().or(z.literal("")),

    parent_id: z.uuid().or(z.literal("")),
  })
  .refine(
    (data) =>
      !data.start_date || !data.due_date || data.due_date >= data.start_date,
    {
      message: "Дата окончания раньше даты начала",
      path: ["due_date"],
    },
  );

export type Issue = z.infer<typeof issueSchema>;

export type IssueForm = z.infer<typeof issueFormSchema>;

export type Priority = z.infer<typeof prioritySchema>;

export type IssueProject = {
  id: string;
  name: string;
  identifier: string;

  states: {
    id: string;
    name: string;
    color: string;
    group: string;
    is_default: boolean;
  }[];

  labels: {
    id: string;
    name: string;
    color: string;
  }[];

  members: {
    id: string;
    name: string;
  }[];

  issues: {
    id: string;
    title: string;
    sequence_id: number;
  }[];
};

export const updateIssueSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Введите название задачи")
      .max(500, "Максимум 500 символов"),

    description: z.string(),

    state_id: z.uuid("Выберите статус"),

    priority: prioritySchema,

    start_date: z.iso.date().or(z.literal("")),

    due_date: z.iso.date().or(z.literal("")),

    parent_id: z.uuid().or(z.literal("")),
    assignee_ids: z.array(z.uuid()),

    label_ids: z.array(z.uuid()),
  })
  .refine(
    (data) =>
      !data.start_date || !data.due_date || data.due_date >= data.start_date,
    {
      message: "Дата окончания раньше даты начала",
      path: ["due_date"],
    },
  );

export type UpdateIssueForm = z.infer<typeof updateIssueSchema>;
