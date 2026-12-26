import "server-only";

import { ApiError, apiFetch } from "@/lib/apiFetch";

import {
    issueSchema,
  issuesResponseSchema,
  type Issue,
} from "./schema";
import z from "zod";

export async function getIssues(
  slug: string,
  projectId: string
): Promise<Issue[]> {
  const workspace = encodeURIComponent(slug);

  const project = encodeURIComponent(projectId);

  const url =
    `/workspaces/${workspace}/projects/${project}/issues/`;

  const issues: Issue[] = [];

  const params = new URLSearchParams({
    limit: "100",
  });

  const seenCursors = new Set<string>();

  while (true) {
    const response = await apiFetch.get(
      `${url}?${params.toString()}`
    );

    const result =
      issuesResponseSchema.parse(response);

    issues.push(...result.data);

    if (!result.next_cursor) {
      break;
    }

    if (seenCursors.has(result.next_cursor)) {
      throw new Error("Повторяющийся cursor");
    }

    seenCursors.add(result.next_cursor);

    params.set("cursor", result.next_cursor);
  }

  return issues;
}

export async function getIssueById(
  slug: string,
  projectId: string,
  issueId: string
): Promise<Issue | null> {
  const validId = z.uuid().safeParse(issueId);

  if (!validId.success) {
    return null;
  }

  const workspace = encodeURIComponent(slug);

  const project = encodeURIComponent(projectId);

  const url =
    `/workspaces/${workspace}/projects/${project}/issues/${issueId}`;

  try {
const response = await apiFetch.get(url);



return issueSchema.parse(response);
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 404
    ) {
      return null;
    }

    throw error;
  }
}