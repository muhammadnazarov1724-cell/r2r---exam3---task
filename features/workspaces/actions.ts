"use server";

import { revalidatePath } from "next/cache";

import { apiFetch, ApiError } from "@/lib/apiFetch";

import {
  createWorkspaceSchema,
  workspaceSchema,
  type CreateWorkspaceInput,
} from "./schema";


// POST WORKSPACE
export async function createWorkspace(
  data: CreateWorkspaceInput
): Promise<{ slug: string } | { message: string }> {

  const parsed = createWorkspaceSchema.safeParse(data);

  if (!parsed.success) {
    return {
      message: "Проверьте введённые данные",
    };
  }

  try {
    const response = await apiFetch.post(
      "/workspaces/",
      parsed.data
    );

    const workspace = workspaceSchema.parse(response);

    revalidatePath("/workspaces", "layout");

    return {
      slug: workspace.slug,
    };

  } catch (error) {
    return {
      message:
        error instanceof ApiError && error.status === 409
          ? "Такой URL уже занят"
          : "Не удалось создать Workspace",
    };
  }
}

// UPDATE WORKSPACE
export async function updateWorkspace(
  slug: string,
  data: CreateWorkspaceInput
): Promise<{ slug: string } | { message: string }> {

  const parsed = createWorkspaceSchema.safeParse(data);

  const oldSlug =
    createWorkspaceSchema.shape.slug.safeParse(slug);

  if (!parsed.success || !oldSlug.success) {
    return {
      message: "Проверьте введённые данные",
    };
  }

  try {
    const response = await apiFetch.patch(
      `/workspaces/${encodeURIComponent(oldSlug.data)}`,
      parsed.data
    );

    const workspace = workspaceSchema.parse(response);

    revalidatePath("/workspaces", "layout");

    return {
      slug: workspace.slug,
    };

  } catch (error) {
    if (error instanceof ApiError) {

      if (error.status === 403) {
        return {
          message: "Недостаточно прав для редактирования",
        };
      }

      if (error.status === 409) {
        return {
          message: "Этот URL уже занят",
        };
      }
    }

    return {
      message: "Не удалось изменить Workspace",
    };
  }
}

// DELETE WORKSPACE
export async function deleteWorkspace(
  slug: string
): Promise<{ success: true } | { message: string }> {

  const parsed =
    createWorkspaceSchema.shape.slug.safeParse(slug);

  if (!parsed.success) {
    return {
      message: "Некорректный Workspace",
    };
  }

  try {
    await apiFetch.delete(
      `/workspaces/${encodeURIComponent(parsed.data)}`
    );

    revalidatePath("/workspaces", "layout");

    return {
      success: true,
    };

  } catch (error) {
    if (error instanceof ApiError) {

      if (error.status === 403) {
        return {
          message: "Удалять Workspace может только владелец",
        };
      }

      if (error.status === 404) {
        return {
          message: "Workspace не найден",
        };
      }
    }

    return {
      message: "Не удалось удалить Workspace",
    };
  }
}