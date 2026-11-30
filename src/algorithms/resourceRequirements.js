/**
 * Resource Requirement Calculation System for Flood Rescue Operations.
 *
 * Automatically estimates emergency supply and transport requirements for
 * individual requests and spatial clusters based on:
 * - Number of affected people
 * - Emergency type (TRAPPED, MEDICAL, EVACUATION, FOOD_WATER, OTHER)
 * - Medical needs (urgent triage / injuries)
 * - Special needs (children, elderly, mobility impairments, pregnant individuals)
 * - Immediate danger (rising floodwater / life-threatening conditions)
 *
 * Calculated Resources:
 * 1. Food Packs (ready-to-eat ration packs)
 * 2. Drinking Water (litres of potable water)
 * 3. Medical Kits (first-aid / emergency trauma kits)
 * 4. Rescue Boats (waterborne extraction vessels)
 *
 * Standalone and fully reusable across services, APIs, and dashboard views.
 */

export const RESOURCE_STANDARDS = {
  // Potable drinking water standards (litres per person)
  WATER_LITERS_STANDARD: 3,         // Standard daily emergency hydration ration (Sphere standard minimum)
  WATER_LITERS_FOOD_WATER_TYPE: 4,  // Higher ration when supply deprivation / isolation is flagged
  WATER_LITERS_TRAPPED_TYPE: 4,     // Stranded without clean water source
  WATER_LITERS_SPECIAL_NEEDS_EXTRA: 1, // Additional hydration for infants, elderly, medical vulnerability

  // Emergency food ration standards (packs per person)
  FOOD_PACKS_STANDARD: 1,           // Single transit/interim meal ration
  FOOD_PACKS_URGENT_TYPE: 2,        // 2 rations for trapped or food-deprived groups
  FOOD_SPECIAL_NEEDS_RATIO: 0.5,    // Supplemental nutrition/care pack per 2 vulnerable dependents

  // Medical kit allocation
  MEDICAL_KIT_PEOPLE_PER_KIT: 4,    // 1 standard kit covers up to 4 patients
  MEDICAL_SPECIAL_NEEDS_EXTRA: 1,   // Supplementary pediatric/geriatric medical pack

  // Rescue boat capacity & requirements
  BOAT_CAPACITY_STANDARD: 5,        // Standard passenger capacity per inflatable/aluminum rescue boat
  BOAT_CAPACITY_SPECIAL_NEEDS: 3,   // Reduced capacity when accommodating stretchers, mobility aids, or elderly
};

/**
 * Calculates required resources for an individual emergency request.
 *
 * @param {Object} req - The emergency request object.
 * @param {number} req.peopleAffected - Number of people needing rescue/relief.
 * @param {string} req.emergencyType - Type of emergency (TRAPPED, MEDICAL, EVACUATION, FOOD_WATER, OTHER).
 * @param {boolean} [req.medicalNeeded=false] - Whether medical assistance is required.
 * @param {boolean} [req.specialNeeds=false] - Whether children, elderly, or mobility-impaired are present.
 * @param {boolean} [req.immediateDanger=false] - Whether life-threatening rising water is present.
 * @param {Object} [standards=RESOURCE_STANDARDS] - Configurable calculation parameters.
 * @returns {Object} Calculated resource requirements with detailed breakdown.
 */
export function calculateResourceRequirements(req, standards = RESOURCE_STANDARDS) {
  if (!req) {
    return {
      foodPacks: 0,
      drinkingWater: 0,
      medicalKits: 0,
      rescueBoats: 0,
      breakdown: {
        foodPacks: { base: 0, specialNeeds: 0, total: 0 },
        drinkingWater: { base: 0, specialNeeds: 0, total: 0 },
        medicalKits: { base: 0, specialNeeds: 0, total: 0 },
        rescueBoats: { needed: false, capacity: standards.BOAT_CAPACITY_STANDARD, total: 0 },
      },
    };
  }

  const rawPeople = Number(req.peopleAffected);
  const people = Number.isFinite(rawPeople) && rawPeople > 0 ? Math.round(rawPeople) : 1;
  const emergencyType = (req.emergencyType || "OTHER").toUpperCase();
  const medicalNeeded = Boolean(req.medicalNeeded);
  const specialNeeds = Boolean(req.specialNeeds);
  const immediateDanger = Boolean(req.immediateDanger);

  // 1. DRINKING WATER (Litres)
  let waterPerPerson = standards.WATER_LITERS_STANDARD;
  if (emergencyType === "FOOD_WATER") {
    waterPerPerson = standards.WATER_LITERS_FOOD_WATER_TYPE;
  } else if (emergencyType === "TRAPPED") {
    waterPerPerson = standards.WATER_LITERS_TRAPPED_TYPE;
  }
  const baseWater = people * waterPerPerson;
  const specialNeedsWater = specialNeeds ? people * standards.WATER_LITERS_SPECIAL_NEEDS_EXTRA : 0;
  const totalWater = baseWater + specialNeedsWater;

  // 2. FOOD PACKS
  const isUrgentFood = emergencyType === "FOOD_WATER" || emergencyType === "TRAPPED";
  const packsPerPerson = isUrgentFood ? standards.FOOD_PACKS_URGENT_TYPE : standards.FOOD_PACKS_STANDARD;
  const baseFood = people * packsPerPerson;
  const specialNeedsFood = specialNeeds ? Math.max(1, Math.ceil(people * standards.FOOD_SPECIAL_NEEDS_RATIO)) : 0;
  const totalFood = baseFood + specialNeedsFood;

  // 3. MEDICAL KITS
  const isMedicalEmergency = medicalNeeded || emergencyType === "MEDICAL";
  let baseMedical = 0;
  let specialNeedsMedical = 0;

  if (isMedicalEmergency) {
    baseMedical = Math.max(1, Math.ceil(people / standards.MEDICAL_KIT_PEOPLE_PER_KIT));
    if (specialNeeds) {
      specialNeedsMedical = standards.MEDICAL_SPECIAL_NEEDS_EXTRA;
    }
  } else if (specialNeeds || immediateDanger) {
    // Preventative first-aid kit for vulnerable or actively endangered evacuees
    baseMedical = 1;
  }
  const totalMedical = baseMedical + specialNeedsMedical;

  // 4. RESCUE BOATS
  // Waterborne extraction is required for TRAPPED, EVACUATION, or when immediateDanger is flagged
  const requiresBoat = emergencyType === "TRAPPED" || emergencyType === "EVACUATION" || immediateDanger;
  let totalBoats = 0;
  const effectiveCapacity = specialNeeds
    ? standards.BOAT_CAPACITY_SPECIAL_NEEDS
    : standards.BOAT_CAPACITY_STANDARD;

  if (requiresBoat) {
    totalBoats = Math.max(1, Math.ceil(people / effectiveCapacity));
  }

  return {
    foodPacks: totalFood,
    drinkingWater: totalWater,
    medicalKits: totalMedical,
    rescueBoats: totalBoats,
    breakdown: {
      foodPacks: {
        base: baseFood,
        specialNeeds: specialNeedsFood,
        total: totalFood,
      },
      drinkingWater: {
        base: baseWater,
        specialNeeds: specialNeedsWater,
        total: totalWater,
      },
      medicalKits: {
        base: baseMedical,
        specialNeeds: specialNeedsMedical,
        total: totalMedical,
      },
      rescueBoats: {
        needed: requiresBoat,
        capacity: effectiveCapacity,
        total: totalBoats,
      },
    },
  };
}

/**
 * Aggregates resource requirements across multiple requests (e.g. for a cluster,
 * zone, or total active queue).
 *
 * @param {Array<Object>} requests - List of emergency requests.
 * @param {Object} [standards=RESOURCE_STANDARDS] - Calculation standards.
 * @returns {Object} Cumulative resource requirements.
 */
export function aggregateResourceRequirements(requests = [], standards = RESOURCE_STANDARDS) {
  const totals = {
    foodPacks: 0,
    drinkingWater: 0,
    medicalKits: 0,
    rescueBoats: 0,
    totalRequests: requests.length,
    totalPeople: 0,
  };

  for (const req of requests) {
    const people = Number(req?.peopleAffected) || 0;
    totals.totalPeople += people;

    const reqResources = req?.resourceRequirements || calculateResourceRequirements(req, standards);
    totals.foodPacks += reqResources.foodPacks || 0;
    totals.drinkingWater += reqResources.drinkingWater || 0;
    totals.medicalKits += reqResources.medicalKits || 0;
    totals.rescueBoats += reqResources.rescueBoats || 0;
  }

  return totals;
}

/**
 * Enriches a request object with its calculated resource requirements.
 *
 * @param {Object} req - The emergency request.
 * @param {Object} [standards=RESOURCE_STANDARDS] - Calculation standards.
 * @returns {Object} The request with `resourceRequirements` attached.
 */
export function withResourceRequirements(req, standards = RESOURCE_STANDARDS) {
  if (!req) return req;
  return {
    ...req,
    resourceRequirements: calculateResourceRequirements(req, standards),
  };
}
