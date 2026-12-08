import { Router } from "express";
import mongoose from "mongoose";
import Hub from "../models/Hub.js";
import authGuard from "../middleware/authGuard.js";
import authorize from "../middleware/authorize.js";

const router = Router();

/**
 * GET /api/v1/hubs
 * Public: lists all hubs.
 */
router.get("/", async (_req, res, next) => {
  try {
    const hubs = await Hub.find().sort({ name: 1 });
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
 * Agent only: toggles a hub's isOperational flag.
 */
router.patch("/:id", authGuard, authorize("agent"), async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid hub ID.",
      });
    }

    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found.",
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
