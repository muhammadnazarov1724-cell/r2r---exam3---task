import { z } from "zod";

export const labelSchema = z.object({
  id: z.string(),
  workspace_id: z.string(),
  project_id: z.string(),
  name: z.string(),
  color: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Label = z.infer<typeof labelSchema>;

export const createLabelSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Введите название метки")
    .max(50, "Максимум 50 символов"),

  color: z
    .string()
    .regex(
      /^#[0-9A-Fa-f]{6}$/,
      "Некорректный цвет"
    ),
});

export type CreateLabelInput = z.infer<typeof createLabelSchema>;


export const labelFormSchema = z.discriminatedUnion(
  "kind",
  [
    createLabelSchema.extend({
      kind: z.literal("add"),
    }),

    createLabelSchema.extend({
      kind: z.literal("edit"),
      id: z.uuid(),
    }),

    z.object({
      kind: z.literal("remove"),
      id: z.uuid(),
    }),
  ]
);

export type LabelInput = z.infer<
  typeof labelFormSchema
>;

export type LabelResult =
  | { success: true }
  | { message: string };