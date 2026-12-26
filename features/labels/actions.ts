"use server";

import { revalidatePath } from "next/cache";

import { z } from "zod";

import { apiFetch, ApiError } from "@/lib/apiFetch";

import { createWorkspaceSchema } from "@/features/workspaces/schema";

import {
  labelFormSchema,
  labelSchema,
  type LabelInput,
  type LabelResult,
} from "./schema";

export async function manageLabel(
  slug: string,
  projectId: string,
  data: LabelInput
): Promise<LabelResult> {

  const parsed = labelFormSchema.safeParse(data);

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
    `/workspaces/${encodeURIComponent(workspaceSlug.data)}/projects/${id.data}/labels`;

  try {

    // CREATE LABEL
    if (values.kind === "add") {

      const response = await apiFetch.post(
        `${url}/`,
        {
          name: values.name,
          color: values.color,
        }
      );

      labelSchema.parse(response);
    }

    // UPDATE LABEL
    if (values.kind === "edit") {

      const response = await apiFetch.patch(
        `${url}/${values.id}`,
        {
          name: values.name,
          color: values.color,
        }
      );

      labelSchema.parse(response);
    }

    // DELETE LABEL
    if (values.kind === "remove") {

      await apiFetch.delete(
        `${url}/${values.id}`
      );
    }

    revalidatePath(
      `/workspaces/${workspaceSlug.data}/projects/${id.data}/settings/labels`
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
          message: "Метка или проект не найдены",
        };
      }

      if (error.status === 409) {
        return {
          message: "Такая метка уже существует",
        };
      }
    }

    return {
      message: "Не удалось выполнить действие",
    };
  }
}