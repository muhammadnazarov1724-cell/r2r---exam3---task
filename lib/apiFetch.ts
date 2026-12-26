import "server-only";

import { cookies, headers } from "next/headers";
import { ACCESS_COOKIE } from "./session";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

async function request(
  url: string,
  method: string,
  data?: unknown
) {
  const cookieStore = await cookies();

  const token = cookieStore.get(ACCESS_COOKIE)?.value;

  const forwardedFor = (await headers()).get("x-forwarded-for");

  const response = await fetch(
    `${process.env.API_URL}${url}`,
    {
      method,

      headers: {
        ...(data !== undefined && {
          "Content-Type": "application/json",
        }),

        ...(token && {
          Authorization: `Bearer ${token}`,
        }),

        ...(forwardedFor && {
          "X-Forwarded-For": forwardedFor,
        }),
      },

      body: data === undefined
        ? undefined
        : JSON.stringify(data),

      cache: "no-store",

      signal: AbortSignal.timeout(10000),
    }
  );

  if (response.status === 204) {
    return undefined;
  }

  const result = await response.json().catch(() => null);

if (!response.ok) {
  if (process.env.NODE_ENV === "development") {
    console.error(
      "API ERROR:",
      response.status,
      result?.error?.message
    );

    console.dir(result?.error?.details, {
      depth: null,
    });
  }

  throw new ApiError(
    response.status,
    result?.error?.message || "Ошибка сервера"
  );
}

  return result;
}

export const apiFetch = {
  get: (url: string) =>
    request(url, "GET"),

  post: (url: string, data?: unknown) =>
    request(url, "POST", data),

  patch: (url: string, data: unknown) =>
    request(url, "PATCH", data),

  delete: (url: string, data?: unknown) =>
    request(url, "DELETE", data),
};