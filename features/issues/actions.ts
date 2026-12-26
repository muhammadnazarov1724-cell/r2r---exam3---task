"use server";

import { revalidatePath } from "next/cache";

import { apiFetch, ApiError } from "@/lib/apiFetch";

import { updateIssueSchema } from "./schema";

import type { UpdateIssueForm } from "./schema";

import { issueFormSchema, issueSchema } from "./schema";

import type { IssueForm } from "./schema";
import z from "zod";
import { redirect } from "next/navigation";

// POST ISSUE
export async function createIssue(slug: string, data: IssueForm) {
  const parsed = issueFormSchema.safeParse(data);

  if (!parsed.success) {
    return {
      message: "Проверьте данные задачи",
    };
  }

  const {
    project_id,
    title,
    description,
    state_id,
    priority,
    assignee_ids,
    label_ids,
    start_date,
    due_date,
    parent_id,
  } = parsed.data;

  if (!state_id) {
    return {
      message: "Выберите статус задачи",
    };
  }

  const workspace = encodeURIComponent(slug);

  const projectId = encodeURIComponent(project_id);

  try {
    const response = await apiFetch.post(
      `/workspaces/${workspace}/projects/${projectId}/issues/`,
      {
        title,

        description,

        state_id,

        priority,

        assignee_ids,

        label_ids,
        start_date: start_date
          ? new Date(`${start_date}T00:00:00Z`).toISOString()
          : null,

        due_date: due_date
          ? new Date(`${due_date}T00:00:00Z`).toISOString()
          : null,

        parent_id: parent_id || null,

        estimate_points: null,
      },
    );

    const issue = issueSchema.parse(response);

    revalidatePath(`/workspaces/${workspace}/projects/${projectId}/issues`);

    return {
      success: true as const,
      id: issue.id,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        message: error.message,
      };
    }

    return {
      message:
        "Не удалось подтвердить создание задачи. Проверьте Work items перед повторной отправкой.",
    };
  }
}

// POST ASSIGNEE
async function addIssueAssignee(issueUrl: string, userId: string) {
  try {
    await apiFetch.post(`${issueUrl}/assignees`, {
      user_id: userId,
    });
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 409 &&
      error.message.includes("already assigned")
    ) {
      return;
    }

    throw error;
  }
}

// POST LABEL
async function addIssueLabel(issueUrl: string, labelId: string) {
  try {
    await apiFetch.post(`${issueUrl}/labels`, {
      label_id: labelId,
    });
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 409 &&
      error.message.includes("already attached")
    ) {
      return;
    }

    throw error;
  }
}

// PATCH ISSUE
export async function updateIssue(
  slug: string,
  projectId: string,
  issueId: string,
  data: UpdateIssueForm,
  initialData: UpdateIssueForm,
) {
  const parsed = updateIssueSchema.safeParse(data);

  const initial = updateIssueSchema.safeParse(initialData);

  if (
    !parsed.success ||
    !initial.success ||
    !z.uuid().safeParse(projectId).success ||
    !z.uuid().safeParse(issueId).success
  ) {
    return {
      message: "Проверьте данные задачи",
    };
  }

  if (parsed.data.parent_id === issueId) {
    return {
      message: "Задача не может быть родителем самой себя",
    };
  }

  const workspace = encodeURIComponent(slug);

  const path = `/workspaces/${workspace}/projects/${projectId}/issues`;

  const url = `${path}/${issueId}`;

  const values = parsed.data;

  const previous = initial.data;

  const currentIssue = issueSchema.parse(await apiFetch.get(url));

  const currentAssignees = currentIssue.assignees.flatMap(
    (item) => item.user_id ?? item.user?.id ?? item.id ?? [],
  );

  const currentLabels = currentIssue.labels.flatMap(
    (item) => item.label_id ?? item.id ?? [],
  );

  // ASSIGNEES

  const addedAssignees = values.assignee_ids.filter(
    (id) =>
      !previous.assignee_ids.includes(id) && !currentAssignees.includes(id),
  );

  const removedAssignees = previous.assignee_ids.filter(
    (id) => !values.assignee_ids.includes(id) && currentAssignees.includes(id),
  );

  // LABELS

  const addedLabels = values.label_ids.filter(
    (id) => !previous.label_ids.includes(id) && !currentLabels.includes(id),
  );

  const removedLabels = previous.label_ids.filter(
    (id) => !values.label_ids.includes(id) && currentLabels.includes(id),
  );
  const changes: Record<string, string | null> = {};

  if (values.title !== previous.title) {
    changes.title = values.title;
  }

  if (values.description !== previous.description) {
    changes.description = values.description;
  }

  if (values.state_id !== previous.state_id) {
    changes.state_id = values.state_id;
  }

  if (values.priority !== previous.priority) {
    changes.priority = values.priority;
  }

  if (values.parent_id !== previous.parent_id) {
    changes.parent_id = values.parent_id || null;
  }

  if (values.start_date !== previous.start_date) {
    changes.start_date = values.start_date
      ? `${values.start_date}T00:00:00.000Z`
      : null;
  }

  if (values.due_date !== previous.due_date) {
    changes.due_date = values.due_date
      ? `${values.due_date}T00:00:00.000Z`
      : null;
  }

  try {
    // UPDATE MAIN FIELDS

    if (Object.keys(changes).length > 0) {
      await apiFetch.patch(url, changes);
    }

    // ADD ASSIGNEES

    for (const userId of addedAssignees) {
      await addIssueAssignee(url, userId);
    }

    // REMOVE ASSIGNEES

    for (const userId of removedAssignees) {
      await removeIssueAssignee(url, userId);
    }

    // ADD LABELS

    for (const labelId of addedLabels) {
      await addIssueLabel(url, labelId);
    }

    // REMOVE LABELS

    for (const labelId of removedLabels) {
      await removeIssueLabel(url, labelId);
    }
  } catch (error) {
    revalidatePath(path);

    const message =
      error instanceof ApiError ? error.message : "Не удалось изменить задачу";

    return {
      message: `${message}. Часть изменений могла сохраниться. Откройте задачу заново.`,
    };
  }

  revalidatePath(path);

  redirect(path);
}

// DELELE ISSUE
export async function deleteIssue(
  slug: string,
  projectId: string,
  issueId: string,
) {
  if (
    !z.uuid().safeParse(projectId).success ||
    !z.uuid().safeParse(issueId).success
  ) {
    return {
      message: "Некорректный ID задачи",
    };
  }

  const workspace = encodeURIComponent(slug);

  const path = `/workspaces/${workspace}/projects/${projectId}/issues`;

  const url = `${path}/${issueId}`;

  try {
    await apiFetch.delete(url);

    revalidatePath(path);
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        message: error.message,
      };
    }

    return {
      message: "Не удалось удалить задачу",
    };
  }

  redirect(path);
}

// DELETE ASSIGNEE
async function removeIssueAssignee(issueUrl: string, userId: string) {
  await apiFetch.delete(`${issueUrl}/assignees/${userId}`);
}

// DELETE LABEL
async function removeIssueLabel(issueUrl: string, labelId: string) {
  await apiFetch.delete(`${issueUrl}/labels/${labelId}`);
}


// QUICK UPDATE ASSIGNEES AND LABELS
export async function updateIssueRelation(
  slug: string,
  projectId: string,
  issueId: string,
  type: "assignee" | "label",
  relationId: string,
  selected: boolean
) {
  if (
    !z.uuid().safeParse(projectId).success ||
    !z.uuid().safeParse(issueId).success ||
    !z.uuid().safeParse(relationId).success ||
    !["assignee", "label"].includes(type) ||
    typeof selected !== "boolean"
  ) {
    return {
      message: "Некорректные данные",
    };
  }

  const workspace = encodeURIComponent(slug);

  const path =
    `/workspaces/${workspace}/projects/${projectId}/issues`;

  const url = `${path}/${issueId}`;

  try {
    // ASSIGNEES

    if (type === "assignee") {
      if (selected) {
        await addIssueAssignee(url, relationId);
      } else {
        await removeIssueAssignee(url, relationId);
      }
    }

    // LABELS

    if (type === "label") {
      if (selected) {
        await addIssueLabel(url, relationId);
      } else {
        await removeIssueLabel(url, relationId);
      }
    }

    revalidatePath(path);

    return {
      success: true as const,
    };
  } catch (error) {
    return {
      message:
        error instanceof ApiError
          ? error.message
          : "Не удалось обновить задачу",
    };
  }
}


// UPDATE ISSUE STATE
export async function updateIssueState(
  slug: string,
  projectId: string,
  issueId: string,
  stateId: string
) {
  if (
    !z.uuid().safeParse(projectId).success ||
    !z.uuid().safeParse(issueId).success ||
    !z.uuid().safeParse(stateId).success
  ) {
    return {
      message: "Некорректные данные задачи",
    };
  }

  const workspace = encodeURIComponent(slug);

  const path =
    `/workspaces/${workspace}/projects/${projectId}/issues`;

  const url = `${path}/${issueId}`;

  try {
    await apiFetch.patch(url, {
      state_id: stateId,
    });

    revalidatePath(path);

    return {
      success: true as const,
    };
  } catch (error) {
    return {
      message:
        error instanceof ApiError
          ? error.message
          : "Не удалось изменить статус задачи",
    };
  }
}