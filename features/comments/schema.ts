import { z } from "zod";

export const commentSchema = z.object({
  id: z.string(),
  issue_id: z.string(),
  author_id: z.string(),
  body: z.string(),

  parent_comment_id: z.string().nullable(),

  created_at: z.string(),
  updated_at: z.string(),
  deleted_at: z.string().nullable(),

  author: z.object({
    id: z.string(),
    display_name: z.string(),
    avatar_url: z.string().nullable(),
  }).nullish(),
});

export const commentsSchema = z.array(commentSchema);

export const commentBodySchema = z
  .string()
  .trim()
  .min(1, "Введите комментарий")
  .max(50000, "Слишком длинный комментарий");

export type Comment = z.infer<typeof commentSchema>;