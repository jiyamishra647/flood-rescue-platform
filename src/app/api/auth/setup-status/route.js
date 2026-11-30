import { NextResponse } from "next/server";
import { hasAdminAccount } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const adminExists = await hasAdminAccount();
  return NextResponse.json({
    setupRequired: !adminExists,
    setupCompleted: adminExists,
  });
}
