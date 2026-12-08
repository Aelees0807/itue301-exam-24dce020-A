import crypto from "node:crypto";
import { Router } from "express";
import mongoose from "mongoose";
import Hub from "../models/Hub.js";
import Parcel from "../models/Parcel.js";
import authGuard from "../middleware/authGuard.js";
import authorize from "../middleware/authorize.js";
import validateParcel from "../middleware/validateParcel.js";

const router = Router();

const NEXT_STATUS = {
  booked: "in-transit",
  "in-transit": "out-for-delivery",
  "out-for-delivery": "delivered",
};

function calculateCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * weightKg;
  return Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge);
}

/**
 * POST /api/v1/parcels
 * Customer only: books a new parcel after validating request body.
 */
router.post(
  "/",
  authGuard,
  authorize("customer"),
  validateParcel,
  async (req, res, next) => {
    try {
      const { originHubId, destinationCity, weightKg, serviceType } = req.body;

      if (!originHubId || !mongoose.Types.ObjectId.isValid(originHubId)) {
        return res.status(400).json({
          success: false,
          message: "A valid originHubId is required.",
        });
      }

      const hub = await Hub.findById(originHubId);
      if (!hub) {
        return res.status(404).json({
          success: false,
          message: "Origin hub not found.",
        });
      }

      if (!hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: "Selected origin hub is currently not operational.",
        });
      }

      const trackingId = `SP-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
      const charge = calculateCharge(weightKg, serviceType);

      const parcel = await Parcel.create({
        trackingId,
        customer: req.user.id,
        originHub: hub._id,
        destinationCity: destinationCity.trim(),
        weightKg,
        serviceType,
        status: "booked",
        charge,
      });

      return res.status(201).json({
        success: true,
        parcel,
      });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * GET /api/v1/parcels/my
 * Customer only: lists parcels belonging to the logged-in customer.
 */
router.get("/my", authGuard, authorize("customer"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customer: req.user.id })
      .populate("originHub", "name city")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Owner only (customer): cancels a booked parcel; returns 403 if not owner.
 */
router.patch(
  "/:id/cancel",
  authGuard,
  authorize("customer"),
  async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid parcel ID.",
        });
      }

      const parcel = await Parcel.findById(req.params.id);
      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found.",
        });
      }

      if (parcel.customer.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: you can only cancel your own parcels.",
        });
      }

      if (parcel.status !== "booked") {
        return res.status(400).json({
          success: false,
          message: `Cannot cancel parcel with status '${parcel.status}'.`,
        });
      }

      parcel.status = "cancelled";
      await parcel.save();

      return res.status(200).json({
        success: true,
        parcel,
      });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * PATCH /api/v1/parcels/:id/status
 * Agent only: advances parcel to the next delivery status.
 */
router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid parcel ID.",
        });
      }

      const parcel = await Parcel.findById(req.params.id);
      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found.",
        });
      }

      const nextStatus = NEXT_STATUS[parcel.status];
      if (!nextStatus) {
        return res.status(400).json({
          success: false,
          message: `Cannot advance parcel from status '${parcel.status}'.`,
        });
      }

      parcel.status = nextStatus;
      await parcel.save();

      return res.status(200).json({
        success: true,
        parcel,
      });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
