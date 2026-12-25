import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/apiFetch";
import { userSchema } from "./schema";

export const getMe = cache(async () => {
  try {
    const user = await apiFetch.get("/auth/me");

    return userSchema.parse(user);

  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login");
    }

    throw error;
  }
});