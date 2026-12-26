import "server-only";

import { apiFetch } from "@/lib/apiFetch";

import {
  commentsSchema,
  type Comment,
} from "./schema";

export function getCommentsUrl(
  slug: string,
  projectId: string,
  issueId: string
) {
  const workspace = encodeURIComponent(slug);
  const project = encodeURIComponent(projectId);
  const issue = encodeURIComponent(issueId);

  return `/workspaces/${workspace}/projects/${project}/issues/${issue}/comments/`;
}

export async function getComments(
  slug: string,
  projectId: string,
  issueId: string
): Promise<Comment[]> {
  const url = getCommentsUrl(slug, projectId, issueId);

  const response = await apiFetch.get(url);

  return commentsSchema.parse(response);
}