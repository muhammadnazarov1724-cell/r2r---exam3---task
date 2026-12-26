import "server-only";
import { apiFetch } from "@/lib/apiFetch";
import { attachmentsSchema, targetSchema, type AttachmentTarget } from "./schema";

export function attachmentPaths(target: AttachmentTarget) {
  const { slug, projectId, issueId } = targetSchema.parse(target);
  const project = `/workspaces/${slug}/projects/${projectId}`;
  return {
    list: `${project}/issues/${issueId}/attachments/`,
    remove: `${project}/attachments/`,
  };
}

export async function getAttachments(target: AttachmentTarget) {
  const data = await apiFetch.get(attachmentPaths(target).list);
  return attachmentsSchema.parse(data);
}
