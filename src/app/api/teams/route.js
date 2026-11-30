import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json(await prisma.rescueTeam.findMany({ orderBy: { teamName: "asc" } }));
}

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const lat = Number(b.latitude), lng = Number(b.longitude), cap = Number(b.capacity);
  if (!b.teamName?.trim() || !["BOAT", "AMBULANCE", "RESCUE", "SUPPLY"].includes(b.teamType) ||
      !(Math.abs(lat) <= 90) || !(Math.abs(lng) <= 180) || !Number.isInteger(cap) || cap < 1)
    return NextResponse.json({ error: "Invalid team." }, { status: 400 });
  const team = await prisma.rescueTeam.create({
    data: { teamName: b.teamName.trim(), teamType: b.teamType, latitude: lat, longitude: lng, capacity: cap },
  });
  return NextResponse.json(team, { status: 201 });
}
