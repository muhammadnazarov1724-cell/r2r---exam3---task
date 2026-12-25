import "server-only";

import { cache } from "react";
import { z } from "zod";

import { apiFetch } from "@/lib/apiFetch";
import { projectMemberSchema, projectSchema } from "./schema";

export const getProjects = cache(
  async (slug: string) => {
    const data = await apiFetch.get(
      `/workspaces/${encodeURIComponent(slug)}/projects/`
    );

    return z.array(projectSchema).parse(data);
  }
);


// GET PROJECT BY ID
export async function getProjectById(
  slug: string,
  projectId: string
) {
  const data = await apiFetch.get(
    `/workspaces/${encodeURIComponent(slug)}/projects/${encodeURIComponent(projectId)}`
  );

  return projectSchema.parse(data);
}


// GET PROJECT MEMBERS
export async function getProjectMembers(
  slug: string,
  projectId: string
) {
  const data = await apiFetch.get(
    `/workspaces/${encodeURIComponent(slug)}/projects/${encodeURIComponent(projectId)}/members`
  );

  return z.array(projectMemberSchema).parse(data);
}