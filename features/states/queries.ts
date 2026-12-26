import "server-only";

import { z } from "zod";

import { apiFetch } from "@/lib/apiFetch";

import { stateSchema } from "./schema";

export async function getStates(
  slug: string,
  projectId: string
) {
  const data = await apiFetch.get(
    `/workspaces/${encodeURIComponent(slug)}/projects/${encodeURIComponent(projectId)}/states/`
  );

  return z.array(stateSchema).parse(data);
}