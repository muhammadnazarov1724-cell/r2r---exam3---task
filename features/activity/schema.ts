import { z } from "zod";

export const activitySchema = z.object({
  id: z.string(),

  workspace_id: z.string(),

  issue_id: z.string().nullable(),

  actor_id: z.string(),

  action: z.string(),

  field: z.string().nullable(),

  old_value: z.string().nullable(),

  new_value: z.string().nullable(),

  created_at: z.string(),

  actor: z.object({
    id: z.string(),
    display_name: z.string(),
    avatar_url: z.string().nullable(),
  }).nullish(),
});

export const activityResponseSchema = z.object({
  data: z.array(activitySchema),

  next_cursor: z.string().nullable(),
});

export type Activity = z.infer<typeof activitySchema>;