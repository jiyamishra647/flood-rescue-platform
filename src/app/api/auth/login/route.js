import { NextResponse } from "next/server";
import { authenticateUser, signSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const { username, password, rememberMe, from } = body || {};

  if (!username || !password) {
    return NextResponse.json(
      { error: "Please enter both username and password." },
      { status: 400 }
    );
  }

  const user = await authenticateUser(username.trim(), password);

  if (!user) {
    return NextResponse.json(
      { error: "Invalid credentials. Please verify your username and password." },
      { status: 401 }
    );
  }

  // 30 days if rememberMe is true, otherwise 24 hours
  const maxAgeSeconds = rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60;
  const token = await signSessionToken(user.username, maxAgeSeconds);

  const redirectUrl = from && typeof from === "string" && from.startsWith("/admin") ? from : "/admin";

  const response = NextResponse.json({
    success: true,
    user: { username: user.username },
    redirectUrl,
  });

  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSeconds,
  });

  return response;
}
