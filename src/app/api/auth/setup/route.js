import { NextResponse } from "next/server";
import { hasAdminAccount, createInitialAdmin } from "@/lib/auth";

export async function POST(req) {
  // 1. Check if admin setup is already done
  const alreadyCompleted = await hasAdminAccount();
  if (alreadyCompleted) {
    return NextResponse.json(
      { error: "Admin setup has already been completed. Public setup is permanently disabled." },
      { status: 403 }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request format." }, { status: 400 });
  }

  const { username, password, confirmPassword } = body || {};

  // 2. Validate input fields
  if (!username || typeof username !== "string" || username.trim().length < 3) {
    return NextResponse.json(
      { error: "Username must be at least 3 characters long." },
      { status: 400 }
    );
  }

  const cleanUsername = username.trim();
  if (!/^[a-zA-Z0-9_.-]{3,50}$/.test(cleanUsername)) {
    return NextResponse.json(
      { error: "Username can only contain letters, numbers, hyphens, periods, or underscores." },
      { status: 400 }
    );
  }

  if (!password || typeof password !== "string" || password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters long." },
      { status: 400 }
    );
  }

  if (password !== confirmPassword) {
    return NextResponse.json(
      { error: "Passwords do not match." },
      { status: 400 }
    );
  }

  // 3. Create the initial admin account
  try {
    const admin = await createInitialAdmin(cleanUsername, password);
    return NextResponse.json(
      {
        success: true,
        message: "Initial Admin account created successfully.",
        username: admin.username,
        redirectUrl: "/login?setup=success",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Failed to create admin account." },
      { status: 400 }
    );
  }
}
