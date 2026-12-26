import "server-only";

import { z } from "zod";

import { apiFetch } from "@/lib/apiFetch";

import { labelSchema } from "./schema";

export async function getLabels(
  slug: string,
  projectId: string
) {
  const data = await apiFetch.get(
    `/workspaces/${encodeURIComponent(slug)}/projects/${encodeURIComponent(projectId)}/labels/`
  );

  return z.array(labelSchema).parse(data);
}