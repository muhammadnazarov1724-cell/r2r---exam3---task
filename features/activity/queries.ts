import "server-only";

import { apiFetch } from "@/lib/apiFetch";

import {
  activityResponseSchema,
  type Activity,
} from "./schema";

export async function getActivities(
  slug: string,
  projectId: string,
  issueId: string
): Promise<Activity[]> {
  const workspace = encodeURIComponent(slug);

  const project = encodeURIComponent(projectId);

  const issue = encodeURIComponent(issueId);

  const url =
    `/workspaces/${workspace}/projects/${project}/issues/${issue}/activity/`;

  const activities: Activity[] = [];

  const params = new URLSearchParams({
    limit: "100",
  });

  const seenCursors = new Set<string>();

  while (true) {
    const response = await apiFetch.get(
      `${url}?${params.toString()}`
    );

    const result = activityResponseSchema.parse(response);

    activities.push(...result.data);

    const cursor = result.next_cursor;

    if (!cursor || seenCursors.has(cursor)) {
      break;
    }

    seenCursors.add(cursor);

    params.set("cursor", cursor);
  }

  return activities;
}