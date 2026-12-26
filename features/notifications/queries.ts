import "server-only";
import { apiFetch } from "@/lib/apiFetch";
import { createWorkspaceSchema } from "@/features/workspaces/schema";
import { notificationsSchema, type NotificationPage } from "./schema";

export function notificationsUrl(slug: string) {
  return `/workspaces/${createWorkspaceSchema.shape.slug.parse(slug)}/notifications/`;
}

export async function getNotifications(slug: string) {
  const url = notificationsUrl(slug);
  const data: NotificationPage["data"] = [];
  const params = new URLSearchParams({ limit: "100" });
  const seen = new Set<string>();
  while (true) {
    const page = notificationsSchema.parse(await apiFetch.get(`${url}?${params}`));
    data.push(...page.data);
    const cursor = page.next_cursor;
    if (!cursor || seen.has(cursor)) return { data, unread_count: page.unread_count };
    seen.add(cursor);
    params.set("cursor", cursor);
  }
}
