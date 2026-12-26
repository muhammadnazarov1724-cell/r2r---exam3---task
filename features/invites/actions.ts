"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiFetch, ApiError } from "@/lib/apiFetch";
import { getInvite, inviteUrl } from "./queries";

export async function acceptInvite(token: string) {
  let slug: string;
  try {
    const invite = await getInvite(token);
    if (invite.expired) return "Срок приглашения истёк.";
    await apiFetch.post(inviteUrl(token) + "/accept");
    slug = invite.workspace.slug;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) return "Войдите в аккаунт и повторите попытку.";
      if (error.status === 403) return "Проверьте, что вы вошли с приглашённой почтой.";
      return error.message;
    }
    return "Не удалось принять приглашение. Попробуйте ещё раз.";
  }
  revalidatePath("/workspaces", "layout");
  redirect(`/workspaces/${slug}/home`);
}
