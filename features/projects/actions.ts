"use server";

import { revalidatePath } from "next/cache";

import { apiFetch, ApiError } from "@/lib/apiFetch";

import {
  createProjectSchema,
  projectMemberForm,
  ProjectMemberInput,
  projectMemberSchema,
  ProjectResult,
  projectSchema,
  UpdateProjectInput,
  updateProjectSchema,
  type ProjectInput,
} from "./schema";

import { createWorkspaceSchema } from "@/features/workspaces/schema";
import z from "zod";

export async function createProject(
  slug: string,
  data: ProjectInput
): Promise<{ id: string } | { message: string }> {

  const parsed = createProjectSchema.safeParse(data);

  const workspaceSlug =
    createWorkspaceSchema.shape.slug.safeParse(slug);

  if (!parsed.success || !workspaceSlug.success) {
    return {
      message: "Проверьте введённые данные",
    };
  }

  try {
    const response = await apiFetch.post(
      `/workspaces/${encodeURIComponent(workspaceSlug.data)}/projects/`,
      parsed.data
    );

    const project = projectSchema.parse(response);

    revalidatePath(
      `/workspaces/${workspaceSlug.data}`,
      "layout"
    );

    return {
      id: project.id,
    };

  } catch (error) {

    if (error instanceof ApiError) {

      if (error.status === 409) {
        return {
          message: "Такой код проекта уже существует",
        };
      }

      if (error.status === 403) {
        return {
          message: "Недостаточно прав",
        };
      }
    }

    return {
      message: "Не удалось создать проект",
    };
  }
}


// UPDATE PROJECT
export async function updateProject(
  slug: string,
  projectId: string,
  data: UpdateProjectInput
): Promise<ProjectResult> {

  const parsed = updateProjectSchema.safeParse(data);

  const workspaceSlug =
    createWorkspaceSchema.shape.slug.safeParse(slug);

  const id = z.uuid().safeParse(projectId);

  if (
    !parsed.success ||
    !workspaceSlug.success ||
    !id.success
  ) {
    return {
      message: "Проверьте введённые данные",
    };
  }

  try {
    const response = await apiFetch.patch(
      `/workspaces/${encodeURIComponent(workspaceSlug.data)}/projects/${id.data}`,
      parsed.data
    );

    projectSchema.parse(response);

    revalidatePath(
      `/workspaces/${workspaceSlug.data}`,
      "layout"
    );

    return {
      success: true,
    };

  } catch (error) {

    if (error instanceof ApiError) {

      if (error.status === 403) {
        return {
          message: "Недостаточно прав",
        };
      }

      if (error.status === 404) {
        return {
          message: "Проект не найден",
        };
      }
    }

    return {
      message: "Не удалось изменить проект",
    };
  }
}



// DELETE PROJECT
export async function deleteProject(
  slug: string,
  projectId: string
): Promise<ProjectResult> {

  const workspaceSlug =
    createWorkspaceSchema.shape.slug.safeParse(slug);

  const id = z.uuid().safeParse(projectId);

  if (!workspaceSlug.success || !id.success) {
    return {
      message: "Некорректные данные проекта",
    };
  }

  try {
    await apiFetch.delete(
      `/workspaces/${encodeURIComponent(workspaceSlug.data)}/projects/${id.data}`
    );

    revalidatePath(
      `/workspaces/${workspaceSlug.data}`,
      "layout"
    );

    return {
      success: true,
    };

  } catch (error) {

    if (error instanceof ApiError) {

      if (error.status === 403) {
        return {
          message: "Недостаточно прав для удаления",
        };
      }

      if (error.status === 404) {
        return {
          message: "Проект не найден",
        };
      }
    }

    return {
      message: "Не удалось удалить проект",
    };
  }
}


// PROJECT MEMBERS
export async function manageProjectMember(
  slug: string,
  projectId: string,
  data: ProjectMemberInput
): Promise<ProjectResult> {

  const parsed = projectMemberForm.safeParse(data);

  const workspaceSlug =
    createWorkspaceSchema.shape.slug.safeParse(slug);

  const id = z.uuid().safeParse(projectId);

  if (
    !parsed.success ||
    !workspaceSlug.success ||
    !id.success
  ) {
    return {
      message: "Некорректные данные",
    };
  }

  const values = parsed.data;

  const url =
    `/workspaces/${encodeURIComponent(workspaceSlug.data)}/projects/${id.data}/members`;

  try {

    // ADD MEMBER
    if (values.kind === "add") {

      const response = await apiFetch.post(url, {
        user_id: values.user_id,
        role: values.role,
      });

      projectMemberSchema.parse(response);
    }

    // REMOVE MEMBER
    if (values.kind === "remove") {

      await apiFetch.delete(
        `${url}/${encodeURIComponent(values.user_id)}`
      );
    }

    revalidatePath(
      `/workspaces/${workspaceSlug.data}/projects/${id.data}/settings/members`
    );

    return {
      success: true,
    };

  } catch (error) {

    if (error instanceof ApiError) {

      if (error.status === 403) {
        return {
          message: "Недостаточно прав",
        };
      }

      if (error.status === 404) {
        return {
          message: "Проект или участник не найден",
        };
      }

      if (error.status === 409) {
        return {
          message: "Участник уже добавлен",
        };
      }
    }

    return {
      message: "Не удалось выполнить действие",
    };
  }
}