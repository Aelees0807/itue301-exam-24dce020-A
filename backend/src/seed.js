import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Customer from "./models/Customer.js";
import Hub from "./models/Hub.js";
import { DEFAULT_AGENT, DEFAULT_HUBS } from "./seedHubs.js";

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/swiftparcel";

async function runSeed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`Connected to MongoDB at ${MONGO_URI}`);

    for (const hubData of DEFAULT_HUBS) {
      await Hub.findOneAndUpdate(
        { name: hubData.name },
        { $set: hubData },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const passwordHash = await bcrypt.hash(DEFAULT_AGENT.password, 10);
    await Customer.findOneAndUpdate(
      { email: DEFAULT_AGENT.email },
      {
        $set: {
          name: DEFAULT_AGENT.name,
          email: DEFAULT_AGENT.email,
          password: passwordHash,
          phone: DEFAULT_AGENT.phone,
          role: "agent",
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const totalHubs = await Hub.countDocuments();
    console.log(
      `Seed complete. Hubs: ${totalHubs}, Agent: ${DEFAULT_AGENT.email}`
    );
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exit(1);
  }
}

runSeed();
