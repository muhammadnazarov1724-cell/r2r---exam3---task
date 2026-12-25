import "server-only";

import { cookies } from "next/headers";

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

export const accessCookie = {
  ...cookieOptions,
  maxAge: 14 * 60,
};

export const refreshCookie = {
  ...cookieOptions,
  maxAge: 7 * 24 * 60 * 60,
};

export async function saveTokens(
  accessToken: string,
  refreshToken: string
) {
  const cookieStore = await cookies();

  cookieStore.set(
    ACCESS_COOKIE,
    accessToken,
    accessCookie
  );

  cookieStore.set(
    REFRESH_COOKIE,
    refreshToken,
    refreshCookie
  );
}