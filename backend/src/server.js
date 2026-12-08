import "dotenv/config";
import mongoose from "mongoose";
import "./listeners/notificationListener.js";
import app from "./app.js";
import { seedDefaultAgent, seedDefaultHubs } from "./seedHubs.js";

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/swiftparcel";

if (!process.env.JWT_SECRET) {
  console.error("FATAL: JWT_SECRET environment variable is not set.");
  process.exit(1);
}

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`Connected to MongoDB at ${MONGO_URI}`);
    await seedDefaultHubs();
    await seedDefaultAgent();

    app.listen(PORT, () => {
      console.log(`SwiftParcel API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer();
