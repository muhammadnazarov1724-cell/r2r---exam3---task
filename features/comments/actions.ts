"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { apiFetch, ApiError } from "@/lib/apiFetch";

import { commentBodySchema } from "./schema";
import { getCommentsUrl } from "./queries";

const targetSchema = z.object({
  slug: z.string().min(1).regex(/^[a-zA-Z0-9_-]+$/),
  projectId: z.string().uuid(),
  issueId: z.string().uuid(),
});


// CREATE COMMENT
export async function createComment(
  slug: string,
  projectId: string,
  issueId: string,
  body: string,
  parentCommentId?: string
) {
  const target = targetSchema.safeParse({
    slug,
    projectId,
    issueId,
  });

  if (!target.success) {
    return { error: "Некорректный адрес задачи" };
  }

  const result = commentBodySchema.safeParse(body);

  if (!result.success) {
    return {
      error: result.error.issues[0].message,
    };
  }

  if (
  parentCommentId !== undefined &&
  !z.string().uuid().safeParse(parentCommentId).success
) {
  return { error: "Некорректный ID комментария" };
}

  try {
    const url = getCommentsUrl(slug, projectId, issueId);

await apiFetch.post(url, {
  body: result.data,
  parent_comment_id: parentCommentId ?? null,
});
  } catch (error) {
    return {
      error:
        error instanceof ApiError
          ? error.message
          : "Не удалось добавить комментарий",
    };
  }

  revalidatePath(
    `/workspaces/${encodeURIComponent(slug)}/projects/${projectId}/issues`
  );

  return { success: true };
}

// UPDATE COMMENT
export async function updateComment(
  slug: string,
  projectId: string,
  issueId: string,
  commentId: string,
  body: string
) {
  const target = targetSchema.extend({
    commentId: z.string().uuid(),
  }).safeParse({
    slug,
    projectId,
    issueId,
    commentId,
  });

  if (!target.success) {
    return { error: "Некорректный адрес комментария" };
  }

  const result = commentBodySchema.safeParse(body);

  if (!result.success) {
    return {
      error: result.error.issues[0].message,
    };
  }

  try {
    const url = getCommentsUrl(
      slug,
      projectId,
      issueId
    );

    await apiFetch.patch(`${url}${commentId}`, {
      body: result.data,
    });
  } catch (error) {
    return {
      error:
        error instanceof ApiError
          ? error.message
          : "Не удалось изменить комментарий",
    };
  }

  revalidatePath(
    `/workspaces/${encodeURIComponent(slug)}/projects/${projectId}/issues`
  );

  return { success: true };
}

// DELETE COMMENT
export async function deleteComment(
  slug: string,
  projectId: string,
  issueId: string,
  commentId: string
) {
  const target = targetSchema.extend({
    commentId: z.string().uuid(),
  }).safeParse({
    slug,
    projectId,
    issueId,
    commentId,
  });

  if (!target.success) {
    return { error: "Некорректный адрес комментария" };
  }

  try {
    const url = getCommentsUrl(
      slug,
      projectId,
      issueId
    );

    await apiFetch.delete(`${url}${commentId}`);
  } catch (error) {
    return {
      error:
        error instanceof ApiError
          ? error.message
          : "Не удалось удалить комментарий",
    };
  }

  revalidatePath(
    `/workspaces/${encodeURIComponent(slug)}/projects/${projectId}/issues`
  );

  return { success: true };
}