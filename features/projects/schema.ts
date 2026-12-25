import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().trim().min(1, "Введите название проекта").max(100),
  identifier: z.string().trim().regex(/^[A-Z0-9]{1,10}$/, "Код проекта — от 1 до 10 символов A–Z или 0–9"),
  description: z.string().trim().max(500),
  lead_id: z.uuid().nullable(),
});

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  identifier: z.string(),
  description: z.string().nullable(),
  lead_id: z.string().nullable(),
  created_at: z.string(),
});

export type Project = z.infer<typeof projectSchema>;
export type ProjectInput = z.infer<typeof createProjectSchema>;
export type CreateAction = (slug: string, data: ProjectInput) =>
  Promise<{ id: string } | { message: string }>;

export const updateProjectSchema = z.object({
  name: createProjectSchema.shape.name,
  description: z.string().trim(),
  lead_id: createProjectSchema.shape.lead_id,
});

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type ProjectResult = { success: true } | { message: string };
export type UpdateProjectAction = (slug: string, id: string, data: UpdateProjectInput) => Promise<ProjectResult>;
export type DeleteProjectAction = (slug: string, id: string) => Promise<ProjectResult>;

export const projectRoles = ["admin", "member", "viewer"] as const;
const projectRole = z.enum(projectRoles);

export const projectMemberSchema = z.object({
  project_id: z.string(),
  user_id: z.string(),
  role: projectRole,
  user: z.object({ display_name: z.string(), email: z.string() }),
});

export const projectMemberForm = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("add"), user_id: z.uuid("Выбери участника"), role: projectRole }),
  z.object({ kind: z.literal("remove"), user_id: z.uuid() }),
]);

export type ProjectMember = z.infer<typeof projectMemberSchema>;
export type ProjectMemberInput = z.infer<typeof projectMemberForm>;
