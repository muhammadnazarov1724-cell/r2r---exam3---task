import { z } from "zod";

export const groups = ["backlog", "unstarted", "started", "completed", "cancelled"] as const;

const fields = z.object({
  name: z.string().trim().min(1, "Введите название статуса").max(50),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  group: z.enum(groups),
  order: z.int().nonnegative("Порядок должен быть не меньше 0"),
  is_default: z.boolean(),
});

export const stateSchema = fields.extend({ id: z.uuid(), project_id: z.uuid() });

export const stateForm = z.discriminatedUnion("kind", [
  fields.extend({ kind: z.literal("add") }),
  fields.extend({ kind: z.literal("edit"), id: z.uuid() }),
  z.object({
    kind: z.literal("remove"),
    id: z.uuid(),
    transfer_to_state_id: z.uuid("Выберите другой статус"),
  }),
]).refine((v) => v.kind !== "remove" || v.id !== v.transfer_to_state_id, {
  message: "Выберите другой статус",
  path: ["transfer_to_state_id"],
});

export type ProjectState = z.infer<typeof stateSchema>;
export type StateInput = z.infer<typeof stateForm>;
export type StateAction = (slug: string, projectId: string, input: StateInput) =>
  Promise<{ success: true } | { message: string }>;
