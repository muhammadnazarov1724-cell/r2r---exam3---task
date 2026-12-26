import { z } from "zod";

export const notificationsSchema = z.object({
  data: z.array(z.object({
    id: z.string(),
    type: z.enum(["issue_assigned", "comment_added", "mentioned"]),
    actor: z.object({ display_name: z.string().nullish() }).nullish(),
    created_at: z.string(),
    is_read: z.boolean(),
  })),
  unread_count: z.number().int().nonnegative(),
  next_cursor: z.string().nullish(),
});

export type NotificationPage = z.infer<typeof notificationsSchema>;
