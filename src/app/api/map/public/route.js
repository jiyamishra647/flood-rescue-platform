import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [requests, teams] = await Promise.all([
      prisma.emergencyRequest.findMany({
        where: { status: { not: "RESOLVED" } },
        select: {
          id: true,
          emergencyType: true,
          status: true,
          latitude: true,
          longitude: true,
          peopleAffected: true,
          immediateDanger: true,
          medicalNeeded: true,
          specialNeeds: true,
          description: true,
          isDemo: true,
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.rescueTeam.findMany({
        select: {
          id: true,
          teamName: true,
          teamType: true,
          latitude: true,
          longitude: true,
          capacity: true,
          available: true,
          isDemo: true,
        },
      }),
    ]);

    // Known elevated community shelters in the operational area
    const shelters = [
      {
        id: "shelter-central",
        name: "Central Community Relief Center",
        category: "SHELTER",
        latitude: 31.241,
        longitude: 75.749,
        capacity: 150,
        currentOccupancy: 42,
        status: "Open & Operational",
        supplies: "Dry blankets, medical triage, clean drinking water",
      },
      {
        id: "shelter-north",
        name: "Highland School Relief Camp",
        category: "SHELTER",
        latitude: 31.272,
        longitude: 75.788,
        capacity: 100,
        currentOccupancy: 28,
        status: "Open & Operational",
        supplies: "Hot meals, infant formula, emergency power",
      },
    ];

    return NextResponse.json({
      requests,
      teams,
      shelters,
    });
  } catch (err) {
    console.error("Public map API error:", err);
    return NextResponse.json(
      { error: "Failed to load map points.", requests: [], teams: [], shelters: [] },
      { status: 500 }
    );
  }
}
