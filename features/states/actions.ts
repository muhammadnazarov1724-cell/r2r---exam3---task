"use server";

import { revalidatePath } from "next/cache";

import { z } from "zod";

import { apiFetch, ApiError } from "@/lib/apiFetch";

import { createWorkspaceSchema } from "@/features/workspaces/schema";

import {
  stateForm,
  stateSchema,
  type StateInput,
} from "./schema";

export async function manageState(
  slug: string,
  projectId: string,
  data: StateInput
): Promise<{ success: true } | { message: string }> {

  const parsed = stateForm.safeParse(data);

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

  const values = parsed.data;

  const url =
    `/workspaces/${encodeURIComponent(workspaceSlug.data)}/projects/${id.data}/states`;

  try {

    // CREATE STATE
    if (values.kind === "add") {

      const response = await apiFetch.post(
        `${url}/`,
        {
          name: values.name,
          color: values.color,
          group: values.group,
          order: values.order,
          is_default: values.is_default,
        }
      );

      stateSchema.parse(response);
    }

    // UPDATE STATE
    if (values.kind === "edit") {

      const response = await apiFetch.patch(
        `${url}/${values.id}`,
        {
          name: values.name,
          color: values.color,
          group: values.group,
          order: values.order,
          is_default: values.is_default,
        }
      );

      stateSchema.parse(response);
    }

    // DELETE STATE
    if (values.kind === "remove") {

      await apiFetch.delete(
        `${url}/${values.id}`,
        {
          transfer_to_state_id:
            values.transfer_to_state_id,
        }
      );
    }

    revalidatePath(
      `/workspaces/${workspaceSlug.data}/projects/${id.data}`,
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
          message: "Проект или статус не найден",
        };
      }

      if (error.status === 409) {
        return {
          message: "Конфликт при изменении статуса",
        };
      }

      if (error.status === 400) {
        return {
          message: "Проверьте данные статуса",
        };
      }
    }

    return {
      message: "Не удалось выполнить действие",
    };
  }
}