import {
  NextResponse,
} from "next/server";

import {
  loginSchema,
} from "@/features/auth/validations/login-schema";

import {
  comparePassword,
  generateToken,
  type AuthUser,
} from "@/lib/auth";

import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
} from "@/lib/auth-cookie";

import {
  writeAuditLog,
} from "@/lib/audit-log";

import {
  prisma,
} from "@/lib/prisma";

import { clearRateLimit, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface LoginErrorResponse {
  success: false;
  error: string;
  code?: string;
}

interface ParsedLoginRequest {
  body: unknown;
  nativeForm: boolean;
}

function noStoreHeaders(): HeadersInit {
  return {
    "Cache-Control": "no-store, max-age=0",
    Pragma: "no-cache",
    "X-Content-Type-Options": "nosniff",
  };
}

function createNativeLoginRedirect(
  request: Request,
  destination: string,
  errorCode?: string,
): NextResponse {
  const url = new URL(destination, request.url);

  if (errorCode) {
    url.searchParams.set("error", errorCode);
  }

  const response =
    NextResponse.redirect(url, { status: 303 });

  Object.entries(noStoreHeaders()).forEach(
    ([key, value]) =>
      response.headers.set(key, String(value)),
  );

  return response;
}

function createLoginError(
  request: Request,
  nativeForm: boolean,
  message: string,
  status: number,
  code?: string,
): NextResponse {
  if (nativeForm) {
    return createNativeLoginRedirect(
      request,
      "/login",
      code ?? "login_failed",
    );
  }

  return NextResponse.json<LoginErrorResponse>(
    {
      success: false,
      error: message,
      ...(code ? { code } : {}),
    },
    {
      status,
      headers: noStoreHeaders(),
    },
  );
}

function invalidCredentialsResponse(
  request: Request,
  nativeForm: boolean,
): NextResponse {
  return createLoginError(
    request,
    nativeForm,
    "Invalid email or password.",
    401,
    "invalid_credentials",
  );
}

async function parseLoginRequest(
  request: Request,
): Promise<ParsedLoginRequest> {
  const contentType =
    request.headers
      .get("content-type")
      ?.toLowerCase() ?? "";

  if (
    contentType.includes("application/json")
  ) {
    return {
      body: await request.json().catch(() => null),
      nativeForm: false,
    };
  }

  if (
    contentType.includes(
      "application/x-www-form-urlencoded",
    ) ||
    contentType.includes("multipart/form-data")
  ) {
    const formData = await request.formData();

    return {
      body: {
        email: formData.get("email"),
        password: formData.get("password"),
      },
      nativeForm: true,
    };
  }

  return {
    body: null,
    nativeForm: false,
  };
}

export async function POST(
  request: Request,
): Promise<Response> {
  let nativeForm = false;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim() || "unknown";

  try {
    const ipLimit = await rateLimit(`pos-login:ip:${ip}`, 40, 15 * 60_000);
    if (!ipLimit.allowed) {
      const response = createLoginError(request, false, "Too many login attempts. Try again later.", 429, "rate_limited");
      response.headers.set("Retry-After", String(Math.max(1, Math.ceil((ipLimit.resetAt - Date.now()) / 1000))));
      return response;
    }
    const parsedRequest =
      await parseLoginRequest(request);

    nativeForm =
      parsedRequest.nativeForm;

    const validation =
      loginSchema.safeParse(
        parsedRequest.body,
      );

    if (!validation.success) {
      return createLoginError(
        request,
        nativeForm,
        validation.error.issues[0]?.message ??
          "Invalid login information.",
        400,
        "invalid_request",
      );
    }

    const {
      email,
      password,
    } = validation.data;

    const accountLimit = await rateLimit(`pos-login:account:${email.toLowerCase()}`, 10, 15 * 60_000);
    if (!accountLimit.allowed) {
      const response = createLoginError(request, nativeForm, "Too many login attempts. Try again later.", 429, "rate_limited");
      response.headers.set("Retry-After", String(Math.max(1, Math.ceil((accountLimit.resetAt - Date.now()) / 1000))));
      return response;
    }

    const user =
      await prisma.user.findUnique({
        where: { email, isActive: true, restaurant: { isActive: true } },
        select: {
          id: true,
          name: true,
          email: true,
          password: true,
          role: true,
          isActive: true,
          restaurantId: true,
        },
      });

    if (
      !user ||
      !user.isActive
    ) {
      return invalidCredentialsResponse(
        request,
        nativeForm,
      );
    }

    const passwordMatches =
      await comparePassword(
        password,
        user.password,
      );

    if (!passwordMatches) {
      return invalidCredentialsResponse(
        request,
        nativeForm,
      );
    }

    const authUser: AuthUser = {
      id: user.id, restaurantId: user.restaurantId, name: user.name,
      email: user.email, role: user.role,
    };
    const loggedInAt = new Date();
    // Independent login: no activation, plan, or device lookup.
    await Promise.all([
      clearRateLimit(`pos-login:ip:${ip}`),
      clearRateLimit(`pos-login:account:${email.toLowerCase()}`),
      prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: loggedInAt } }),
      writeAuditLog(prisma, { restaurantId: user.restaurantId, userId: user.id,
        module: "AUTH", action: "LOGIN", entityType: "User", entityId: user.id,
        newData: { role: user.role, loggedInAt: loggedInAt.toISOString() } }),
    ]);
    const token = generateToken(authUser);
    const response = nativeForm
      ? createNativeLoginRedirect(request, "/dashboard")
      : NextResponse.json({ success: true, user: authUser }, { headers: noStoreHeaders() });
    response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    response.headers.set("Cache-Control", "no-store, max-age=0");
    return response;
  } catch (error: unknown) {
    console.error("LOGIN_ROUTE_ERROR:", error);
    return createLoginError(request, nativeForm, "Login could not be completed.", 500, "login_failed");
  }
}
