// Fictional DEMO data only. Not real people, not real emergencies.
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const CENTER = { lat: 31.22, lng: 75.77 }; // arbitrary demo centre — change freely
let s = 42;
const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
const jitter = (km) => (rnd() - 0.5) * 2 * (km / 111);
const pick = (a) => a[Math.floor(rnd() * a.length)];

async function main() {
  await prisma.assignment.deleteMany();
  await prisma.emergencyRequest.deleteMany({ where: { isDemo: true } });
  await prisma.rescueTeam.deleteMany({ where: { isDemo: true } });
  await prisma.resource.deleteMany({ where: { isDemo: true } });

  const hotspots = [
    { lat: CENTER.lat + 0.03, lng: CENTER.lng - 0.02, n: 9 },
    { lat: CENTER.lat - 0.02, lng: CENTER.lng + 0.03, n: 7 },
    { lat: CENTER.lat + 0.01, lng: CENTER.lng + 0.06, n: 5 },
  ];
  const types = ["TRAPPED", "MEDICAL", "EVACUATION", "FOOD_WATER", "OTHER"];
  const statuses = ["PENDING", "VERIFIED", "VERIFIED", "VERIFIED", "RESOLVED"];
  let i = 1;
  const make = (lat, lng) => ({
    citizenName: `Demo Citizen ${i++}`,
    contactPhone: "000-000-0000",
    latitude: lat, longitude: lng,
    emergencyType: pick(types),
    peopleAffected: 1 + Math.floor(rnd() * 8),
    immediateDanger: rnd() < 0.3,
    medicalNeeded: rnd() < 0.25,
    specialNeeds: rnd() < 0.3,
    description: "Demo request (simulated data)",
    status: pick(statuses),
    isDemo: true,
    createdAt: new Date(Date.now() - Math.floor(rnd() * 10) * 3600 * 1000),
  });
  const data = [];
  for (const h of hotspots)
    for (let k = 0; k < h.n; k++) data.push(make(h.lat + jitter(0.6), h.lng + jitter(0.6)));
  for (let k = 0; k < 3; k++) // isolated requests (DBSCAN noise)
    data.push(make(CENTER.lat + jitter(9), CENTER.lng + jitter(9)));
  await prisma.emergencyRequest.createMany({ data });

  await prisma.rescueTeam.createMany({
    data: [
      ["Demo Boat Team A", "BOAT", 8, 0.00, 0.00],
      ["Demo Boat Team B", "BOAT", 10, 0.04, 0.04],
      ["Demo Ambulance 1", "AMBULANCE", 4, -0.02, 0.01],
      ["Demo Rescue Unit 1", "RESCUE", 12, 0.02, -0.03],
      ["Demo Supply Truck", "SUPPLY", 30, -0.03, -0.02],
    ].map(([teamName, teamType, capacity, dLat, dLng]) => ({
      teamName, teamType, capacity,
      latitude: CENTER.lat + dLat, longitude: CENTER.lng + dLng, isDemo: true,
    })),
  });
  await prisma.resource.createMany({
    data: [
      ["Rescue boats", "BOAT", 6, 4],
      ["Medical kits", "MEDICAL", 40, 31],
      ["Water (litres)", "WATER", 2000, 1450],
      ["Food packs", "FOOD", 500, 380],
    ].map(([resourceName, resourceType, totalQuantity, availableQuantity]) => ({
      resourceName, resourceType, totalQuantity, availableQuantity, isDemo: true,
    })),
  });
  console.log("Seeded demo data.");
}
main().finally(() => prisma.$disconnect());
