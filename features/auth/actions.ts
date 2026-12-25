"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { apiFetch, ApiError } from "@/lib/apiFetch";

import {
  saveTokens,
  ACCESS_COOKIE,
  REFRESH_COOKIE,
} from "@/lib/session";

import {
  registerSchema,
  loginSchema,
  tokensSchema,
  userSchema,
  updateProfileSchema,
  changePasswordSchema,
  type RegisterInput,
  type LoginInput,
  type UpdateProfileInput,
  type ChangePasswordInput,
} from "./schema";

export type ActionResult =
  | { success: true }
  | { success: false; message: string };


// Register

export async function registerUser(
  data: RegisterInput
): Promise<ActionResult> {

  const parsed = registerSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      message: "Проверьте данные",
    };
  }

  try {
    const response = await apiFetch.post(
      "/auth/register",
      parsed.data
    );

    const tokens = tokensSchema.parse(response);

    await saveTokens(
      tokens.access_token,
      tokens.refresh_token
    );

    return { success: true };

  } catch (error) {
    return {
      success: false,
      message:
        error instanceof ApiError && error.status === 409
          ? "Email уже зарегистрирован"
          : "Ошибка регистрации",
    };
  }
}


// Login

export async function loginUser(
  data: LoginInput
): Promise<ActionResult> {

  const parsed = loginSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      message: "Проверьте данные",
    };
  }

  try {
    const response = await apiFetch.post(
      "/auth/login",
      parsed.data
    );

    const tokens = tokensSchema.parse(response);

    await saveTokens(
      tokens.access_token,
      tokens.refresh_token
    );

    return { success: true };

  } catch (error) {
    return {
      success: false,
      message:
        error instanceof ApiError && error.status === 401
          ? "Неверный email или пароль"
          : "Ошибка входа",
    };
  }
}


// Logout

export async function logoutUser() {
  const cookieStore = await cookies();

  const refreshToken =
    cookieStore.get(REFRESH_COOKIE)?.value;

  try {
    if (refreshToken) {
      await apiFetch.post("/auth/logout", {
        refresh_token: refreshToken,
      });
    }
  } catch {
    console.error("Ошибка выхода на сервере");
  }

  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);

  revalidatePath("/workspaces", "layout");

  redirect("/login");
}


// Edit Profile

export async function updateProfile(
  data: UpdateProfileInput
): Promise<ActionResult> {

  const parsed = updateProfileSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      message: "Проверьте имя",
    };
  }

  try {
    const response = await apiFetch.patch(
      "/auth/me",
      parsed.data
    );

    userSchema.parse(response);

  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login");
    }

    return {
      success: false,
      message: "Ошибка изменения имени",
    };
  }

  revalidatePath("/workspaces", "layout");

  return { success: true };
}


// Change Password

export async function changePassword(
  data: ChangePasswordInput
): Promise<ActionResult> {

  const parsed = changePasswordSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      message: "Проверьте данные",
    };
  }

  try {
    await apiFetch.post("/auth/change-password", {
      current_password: parsed.data.current_password,
      new_password: parsed.data.new_password,
    });

  } catch (error) {
    return {
      success: false,
      message:
        error instanceof ApiError &&
        (error.status === 400 || error.status === 401)
          ? "Проверьте текущий пароль"
          : "Ошибка изменения пароля",
    };
  }

  const cookieStore = await cookies();

  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);

  revalidatePath("/workspaces", "layout");

  redirect("/login");
}