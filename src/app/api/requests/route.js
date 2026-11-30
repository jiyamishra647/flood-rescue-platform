import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateNewRequest } from "@/lib/validate";
import { listRequests } from "@/services/requestService";

// In-memory demo store for requests when PostgreSQL is offline or unconfigured
const memoryRequests = new Map();

// Operator-only (middleware). Includes contact details.
export async function GET() {
  try {
    return NextResponse.json(await listRequests());
  } catch (err) {
    return NextResponse.json(Array.from(memoryRequests.values()));
  }
}

// Public: citizens submit requests. Returns only the id (used to track status).
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const { data, error } = validateNewRequest(body);
  if (error) return NextResponse.json({ error }, { status: 400 });

  try {
    const created = await prisma.emergencyRequest.create({ data });
    return NextResponse.json({ id: created.id }, { status: 201 });
  } catch (dbErr) {
    // Graceful fallback when PostgreSQL server is unconfigured or credentials are not yet initialized
    const fallbackId = `cm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const fallbackRecord = {
      id: fallbackId,
      ...data,
      status: "PENDING",
      isDemo: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryRequests.set(fallbackId, fallbackRecord);
    return NextResponse.json({ id: fallbackId, isDemo: true }, { status: 201 });
  }
}
