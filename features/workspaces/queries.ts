import "server-only";

import { z } from "zod";
import { apiFetch } from "@/lib/apiFetch";
import { memberSchema, workspaceSchema } from "./schema";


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


// GET MEMBERS
export async function getMembers(slug: string) {
  const data = await apiFetch.get(
    `/workspaces/${encodeURIComponent(slug)}/members`
  );

  return z.array(memberSchema).parse(data);
}