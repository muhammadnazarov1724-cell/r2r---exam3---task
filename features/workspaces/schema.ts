import { z } from "zod";

export const workspaceSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  owner_id: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Workspace = z.infer<typeof workspaceSchema>;


export const createWorkspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Введите название")
    .max(100, "Максимум 100 символов"),

  slug: z
    .string()
    .trim()
    .min(2, "Минимум 2 символа")
    .max(50, "Максимум 50 символов")
    .regex(
      /^[a-z0-9-]+$/,
      "Только маленькие английские буквы, цифры и дефис"
    ),
});

export type CreateWorkspaceInput = z.infer<
  typeof createWorkspaceSchema
>;