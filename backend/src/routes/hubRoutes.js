import { Router } from "express";
import Hub from "../models/Hub.js";
import hubCache, { HUBS_CACHE_KEY } from "../cache/hubCache.js";
import authGuard from "../middleware/authGuard.js";
import authorize from "../middleware/authorize.js";

const router = Router();

/**
 * GET /api/v1/hubs
 * Public: lists all hubs (60s in-memory cache with X-Cache: HIT / MISS).
 */
router.get("/", async (_req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs !== undefined) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);

    res.set("X-Cache", "MISS");
    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/v1/hubs/:id
 * Agent only: toggles a hub's isOperational flag and invalidates the hubs cache.
 */
router.patch("/:id", authGuard, authorize("agent"), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found.",
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();
    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
