import "server-only";
import { cookies } from "next/headers";
import { ACCESS_COOKIE } from "@/lib/session";
import { apiFetch, ApiError } from "@/lib/apiFetch";
import { inviteSchema, tokenSchema } from "./schema";
import { userSchema } from "@/features/auth/schema";

export function inviteUrl(token: string) {
  return "/invites/" + encodeURIComponent(tokenSchema.parse(token));
}

export async function getInvite(token: string) {
  const invite = inviteSchema.parse(await apiFetch.get(inviteUrl(token)));
  return { ...invite, expired: Date.parse(invite.expires_at) <= Date.now() };
}

// Unlike getMe(), this public page must also work before login.
export async function getInviteViewer() {
  if (!(await cookies()).has(ACCESS_COOKIE)) return null;
  try {
    return userSchema.parse(await apiFetch.get("/auth/me"));
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}
