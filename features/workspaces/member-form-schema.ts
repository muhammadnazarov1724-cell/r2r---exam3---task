import { z } from "zod";

export const roles = ["admin", "member", "guest"] as const;
const role = z.enum(roles);
const user_id = z.uuid("Введите UUID пользователя");

export const memberFormSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("invite"), email: z.email("Проверьте email"), role }),
  z.object({ kind: z.literal("add"), user_id, role }),
  z.object({ kind: z.literal("edit"), user_id, role }),
  z.object({ kind: z.literal("remove"), user_id }),
]);

export type MemberInput = z.infer<typeof memberFormSchema>;
export type Member = {
  user_id: string;
  role: "owner" | typeof roles[number];
  user: { display_name: string; email: string };
};
export type MemberAction = (slug: string, input: MemberInput) =>
  Promise<{ success: true; invitePath?: string } | { message: string }>;

export const accessSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("leave") }),
  z.object({ kind: z.literal("transfer"), user_id }),
]);

export type AccessInput = z.infer<typeof accessSchema>;
export type AccessAction = (slug: string, input: AccessInput) =>
  Promise<{ success: true } | { message: string }>;
