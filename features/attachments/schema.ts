import { z } from "zod";
import { createWorkspaceSchema } from "@/features/workspaces/schema";

export const targetSchema = z.object({
  slug: createWorkspaceSchema.shape.slug,
  projectId: z.uuid(),
  issueId: z.uuid(),
});

export type AttachmentTarget = z.infer<typeof targetSchema>;

export const fileSchema = z.object({
  file_name: z.string().min(1).max(255),
  file_size: z.number().int().positive(),
  mime_type: z.string().min(1).max(255),
});

export const attachmentsSchema = z.array(fileSchema.extend({
  id: z.uuid(),
  uploaded_by_id: z.string(),
  download_url: z.httpUrl(),
}));

export type Attachment = z.infer<typeof attachmentsSchema>[number];

export const registrationSchema = z.object({
  attachment: z.object({ id: z.uuid() }),
  upload: z.object({
    url: z.httpUrl(),
    method: z.string(),
    headers: z.record(z.string(), z.string()).default({}),
  }),
});
