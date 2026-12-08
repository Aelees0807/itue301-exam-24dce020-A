import bcrypt from "bcryptjs";
import Customer from "./models/Customer.js";
import Hub from "./models/Hub.js";

export const DEFAULT_HUBS = [
  {
    name: "Ahmedabad Central Hub",
    city: "Ahmedabad",
    pincode: "380001",
    isOperational: true,
  },
  {
    name: "Vadodara Express Hub",
    city: "Vadodara",
    pincode: "390001",
    isOperational: true,
  },
  {
    name: "Surat Logistics Hub",
    city: "Surat",
    pincode: "395003",
    isOperational: true,
  },
  {
    name: "Rajkot Regional Hub",
    city: "Rajkot",
    pincode: "360001",
    isOperational: false,
  },
];

export const DEFAULT_AGENT = {
  name: "SwiftParcel Agent",
  email: "agent@swiftparcel.com",
  password: "agent123",
  phone: "9999999999",
  role: "agent",
};

/**
 * Seed default hubs when the hubs collection is empty (at least 3 hubs,
 * including one non-operational hub for Task 4 validation testing).
 */
export async function seedDefaultHubs() {
  const count = await Hub.countDocuments();
  if (count === 0) {
    await Hub.insertMany(DEFAULT_HUBS);
    console.log(`Seeded ${DEFAULT_HUBS.length} default hubs.`);
  }
}

/**
 * Seed a default agent account directly in MongoDB if not already present.
 */
export async function seedDefaultAgent() {
  const existing = await Customer.findOne({ email: DEFAULT_AGENT.email });
  if (!existing) {
    const passwordHash = await bcrypt.hash(DEFAULT_AGENT.password, 10);
    await Customer.create({
      name: DEFAULT_AGENT.name,
      email: DEFAULT_AGENT.email,
      password: passwordHash,
      phone: DEFAULT_AGENT.phone,
      role: DEFAULT_AGENT.role,
    });
    console.log(`Seeded default agent account (${DEFAULT_AGENT.email}).`);
  }
}
