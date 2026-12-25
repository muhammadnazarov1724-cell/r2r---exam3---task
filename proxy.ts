import {
  NextResponse,
  type NextRequest,
} from "next/server";

import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  accessCookie,
  refreshCookie,
} from "@/lib/session";

import { tokensSchema } from "@/features/auth/schema";


function redirectToLogin(request: NextRequest) {

  const response = NextResponse.redirect(
    new URL("/login", request.url)
  );

  response.cookies.delete(ACCESS_COOKIE);
  response.cookies.delete(REFRESH_COOKIE);

  return response;
}


export async function proxy(request: NextRequest) {

  const accessToken =
    request.cookies.get(ACCESS_COOKIE)?.value;

  const refreshToken =
    request.cookies.get(REFRESH_COOKIE)?.value;

  if (accessToken) {
    return NextResponse.next();
  }

  if (!refreshToken) {
    return redirectToLogin(request);
  }

  try {
    const forwardedFor =
      request.headers.get("x-forwarded-for");

    const response = await fetch(
      `${process.env.API_URL}/auth/refresh`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          ...(forwardedFor && {
            "X-Forwarded-For": forwardedFor,
          }),
        },

        body: JSON.stringify({
          refresh_token: refreshToken,
        }),

        cache: "no-store",

        signal: AbortSignal.timeout(10000),
      }
    );

    if (response.status === 401) {
      return redirectToLogin(request);
    }

    if (!response.ok) {
      return new NextResponse(
        "Сервер временно недоступен",
        { status: 503 }
      );
    }

    const data = await response.json();

    const tokens = tokensSchema.parse(data);

    request.cookies.set(
      ACCESS_COOKIE,
      tokens.access_token
    );

    request.cookies.set(
      REFRESH_COOKIE,
      tokens.refresh_token
    );

    const nextResponse = NextResponse.next({
      request: {
        headers: new Headers(request.headers),
      },
    });

    nextResponse.cookies.set(
      ACCESS_COOKIE,
      tokens.access_token,
      accessCookie
    );

    nextResponse.cookies.set(
      REFRESH_COOKIE,
      tokens.refresh_token,
      refreshCookie
    );

    return nextResponse;

  } catch {
    return new NextResponse(
      "Сервер временно недоступен",
      { status: 503 }
    );
  }
}


export const config = {
  matcher: [
    "/workspaces/:path*",
    "/profile/:path*",
  ],
};