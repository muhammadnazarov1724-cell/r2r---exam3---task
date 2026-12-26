import { z } from "zod";
import { createWorkspaceSchema } from "@/features/workspaces/schema";

export const tokenSchema = z.string().min(1).refine((token) => token !== "." && token !== "..");

export const inviteSchema = z.object({
  email: z.email(),
  role: z.enum(["admin", "member", "guest"]),
  expires_at: z.iso.datetime({ offset: true }),
  workspace: z.object({
    name: z.string(),
    slug: createWorkspaceSchema.shape.slug,
  }),
  invited_by: z.object({ display_name: z.string() }).nullish(),
});
