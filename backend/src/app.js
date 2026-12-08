import express from "express";
import cors from "cors";
import requestLogger from "./middleware/requestLogger.js";
import authRoutes from "./routes/authRoutes.js";
import hubRoutes from "./routes/hubRoutes.js";
import parcelRoutes from "./routes/parcelRoutes.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Order: requestLogger -> cors -> express.json() -> routers -> 404 -> errorHandler
app.use(requestLogger);
app.use(
  cors({
    origin: allowedOrigins,
    exposedHeaders: ["X-Cache"],
  })
);
app.use(express.json());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
