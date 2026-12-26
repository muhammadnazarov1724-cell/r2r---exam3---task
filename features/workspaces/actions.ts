"use server";

import { revalidatePath } from "next/cache";

import { apiFetch, ApiError } from "@/lib/apiFetch";

import {
  createWorkspaceSchema,
  memberSchema,
  workspaceSchema,
  type CreateWorkspaceInput,
} from "./schema";
import z from "zod";
import { AccessInput, accessSchema, memberFormSchema, MemberInput } from "./member-form-schema";
import { redirect } from "next/navigation";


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

// MEMBERS
export async function manageMember(
  slug: string,
  data: MemberInput
): Promise<{ success: true; invitePath?: string } | { message: string }> {

  const parsed = memberFormSchema.safeParse(data);

  const workspaceSlug =
    createWorkspaceSchema.shape.slug.safeParse(slug);

  if (!parsed.success || !workspaceSlug.success) {
    return {
      message: "Проверьте введённые данные",
    };
  }

  const values = parsed.data;

  const url =
    `/workspaces/${encodeURIComponent(workspaceSlug.data)}/members`;

  try {

    // ADD MEMBER
    if (values.kind === "add") {
      const response = await apiFetch.post(url, {
        user_id: values.user_id,
        role: values.role,
      });

      memberSchema.parse(response);
    }

    // INVITE MEMBER
    if (values.kind === "invite") {
      const response = await apiFetch.post(
        `${url}/invite`,
        {
          email: values.email,
          role: values.role,
        }
      );

      const invite = z.object({
        token: z.string().min(1).optional(),
        email: z.email(),
      }).parse(response);

      if (invite.token) {
        return { success: true, invitePath: "/invites/" + encodeURIComponent(invite.token) };
      }
    }

    // EDIT ROLE
    if (values.kind === "edit") {
      const response = await apiFetch.patch(
        `${url}/${encodeURIComponent(values.user_id)}`,
        {
          role: values.role,
        }
      );

      memberSchema.parse(response);
    }

    // DELETE MEMBER
    if (values.kind === "remove") {
      await apiFetch.delete(
        `${url}/${encodeURIComponent(values.user_id)}`
      );
    }

    revalidatePath(
      `/workspaces/${workspaceSlug.data}/settings/members`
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
          message: "Пользователь или Workspace не найден",
        };
      }

      if (error.status === 409) {
        return {
          message: "Участник или приглашение уже существует",
        };
      }
    }

    return {
      message: "Не удалось выполнить действие",
    };
  }
}

export async function manageAccess(
  slug: string,
  data: AccessInput
): Promise<{ success: true } | { message: string }> {

  const parsed = accessSchema.safeParse(data);

  const workspaceSlug =
    createWorkspaceSchema.shape.slug.safeParse(slug);

  if (!parsed.success || !workspaceSlug.success) {
    return {
      message: "Некорректные данные",
    };
  }

  const values = parsed.data;

  const url =
    `/workspaces/${encodeURIComponent(workspaceSlug.data)}`;

  try {

    // LEAVE WORKSPACE
    if (values.kind === "leave") {
      await apiFetch.post(`${url}/leave`);
    }

    // TRANSFER OWNERSHIP
    if (values.kind === "transfer") {
      const response = await apiFetch.post(
        `${url}/transfer-ownership`,
        {
          user_id: values.user_id,
        }
      );

      workspaceSchema.parse(response);
    }

  } catch (error) {

    if (error instanceof ApiError) {

      if (error.status === 403) {
        return {
          message: "Недостаточно прав",
        };
      }

      if (error.status === 404) {
        return {
          message: "Workspace или участник не найден",
        };
      }
    }

    return {
      message: "Не удалось выполнить действие",
    };
  }

  revalidatePath("/workspaces", "layout");

  if (values.kind === "leave") {
    redirect("/workspaces");
  }

  return {
    success: true,
  };
}
