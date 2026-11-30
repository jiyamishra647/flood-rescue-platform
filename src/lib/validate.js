import { TYPE_LABEL } from "./utils";

/** Server-side validation for a new citizen request. Returns { error } or { data }. */
export function validateNewRequest(b) {
  const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const lat = Number(b?.latitude), lng = Number(b?.longitude);
  const people = Number(b?.peopleAffected);
  const name = str(b?.citizenName, 80);
  const phone = str(b?.contactPhone, 30);
  if (name.length < 2) return { error: "Enter your name." };
  if (!/^[0-9+()\-\s]{6,30}$/.test(phone)) return { error: "Enter a valid phone number." };
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180)
    return { error: "Choose your location on the map or use GPS." };
  if (!(b?.emergencyType in TYPE_LABEL)) return { error: "Choose an emergency type." };
  if (!Number.isInteger(people) || people < 1 || people > 500)
    return { error: "People affected must be a whole number from 1 to 500." };
  return {
    data: {
      citizenName: name, contactPhone: phone, latitude: lat, longitude: lng,
      emergencyType: b.emergencyType, peopleAffected: people,
      immediateDanger: !!b.immediateDanger, medicalNeeded: !!b.medicalNeeded, specialNeeds: !!b.specialNeeds,
      description: str(b?.description, 1000),
    },
  };
}
