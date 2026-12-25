import "server-only";

import { z } from "zod";
import { apiFetch } from "@/lib/apiFetch";
import { workspaceSchema } from "./schema";


// GET ALL
export async function getWorkspaces() {
  const data = await apiFetch.get("/workspaces/");

  return z.array(workspaceSchema).parse(data);
}


// GET BY SLUG
export async function getWorkspaceBySlug(slug: string) {
  const data = await apiFetch.get(
    `/workspaces/${encodeURIComponent(slug)}`
  );

  return workspaceSchema.parse(data);
}