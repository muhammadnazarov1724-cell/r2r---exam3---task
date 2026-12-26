"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { apiFetch } from "@/lib/apiFetch";
import { notificationsUrl } from "./queries";

export async function markRead(slug: string, id: string) {
  try {
    const path = id === "all" ? "read-all" : `${z.uuid().parse(id)}/read`;
    await apiFetch.post(notificationsUrl(slug) + path);
    refresh();
    return { success: true };
  } catch {
    return { success: false };
  }
}
