import Hub from "./models/Hub.js";

const DEFAULT_HUBS = [
  { name: "Ahmedabad Central Hub", city: "Ahmedabad", isOperational: true },
  { name: "Vadodara Express Hub", city: "Vadodara", isOperational: true },
  { name: "Surat Logistics Hub", city: "Surat", isOperational: true },
  { name: "Rajkot Regional Hub", city: "Rajkot", isOperational: true },
];

/**
 * Seed default operational hubs once if the hubs collection is empty.
 */
export async function seedDefaultHubs() {
  const count = await Hub.countDocuments();
  if (count === 0) {
    await Hub.insertMany(DEFAULT_HUBS);
    console.log(`Seeded ${DEFAULT_HUBS.length} default hubs.`);
  }
}
