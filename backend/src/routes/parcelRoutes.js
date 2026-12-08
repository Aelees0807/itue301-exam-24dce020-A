import { Router } from "express";
import mongoose from "mongoose";
import Customer from "../models/Customer.js";
import Hub from "../models/Hub.js";
import Parcel from "../models/Parcel.js";
import parcelEvents from "../events/parcelEvents.js";
import authGuard from "../middleware/authGuard.js";
import authorize from "../middleware/authorize.js";
import validateParcel from "../middleware/validateParcel.js";

const router = Router();

const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

function calculateCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * weightKg;
  return Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge);
}

function generateTrackingId() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${randomDigits}`;
}

/**
 * POST /api/v1/parcels
 * Customer only: verifies operational origin hub, computes charge server-side,
 * generates unique trackingId, saves parcel, and returns 201.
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
          message: "Origin hub does not exist or is invalid.",
        });
      }

      const hub = await Hub.findById(originHubId);
      if (!hub || !hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: "Origin hub does not exist or is not operational.",
        });
      }

      // Compute charge on server; ignore any charge sent by client
      const charge = calculateCharge(weightKg, serviceType);
      const trackingId = generateTrackingId();

      const parcel = await Parcel.create({
        trackingId,
        customerId: req.user.id,
        originHubId: hub._id,
        destinationCity: destinationCity.trim(),
        weightKg,
        serviceType,
        charge,
        status: "booked",
      });

      const customer = await Customer.findById(req.user.id)
        .select("email")
        .lean();

      // Emit asynchronously without awaiting so HTTP 201 returns immediately
      parcelEvents.emit("parcel-booked", {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        customerEmail: customer?.email || "",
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
 * GET /api/v1/parcels
 * Agent only: lists all parcels sorted newest first for status management.
 */
router.get("/", authGuard, authorize("agent"), async (_req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city")
      .populate("customerId", "name email");

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/v1/parcels/my
 * Customer only: filters by req.user.id, sorts newest first,
 * and populates originHubId ('name city').
 */
router.get("/my", authGuard, authorize("customer"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city");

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
 * Owner only (customer): allowed only when status is 'booked' (else 400).
 */
router.patch(
  "/:id/cancel",
  authGuard,
  authorize("customer"),
  async (req, res, next) => {
    try {
      const parcel = await Parcel.findById(req.params.id);
      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found.",
        });
      }

      if (parcel.customerId.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: you can only cancel your own parcels.",
        });
      }

      if (parcel.status !== "booked") {
        return res.status(400).json({
          success: false,
          message: `Cannot cancel parcel with status '${parcel.status}'. Only 'booked' parcels can be cancelled.`,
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
 * Agent only: moves parcel forward one step along FLOW
 * (booked -> in-transit -> out-for-delivery -> delivered).
 * Rejects backward or skipped moves with 400.
 */
router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
    try {
      const parcel = await Parcel.findById(req.params.id);
      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found.",
        });
      }

      const currentIndex = FLOW.indexOf(parcel.status);
      if (currentIndex === -1 || currentIndex === FLOW.length - 1) {
        return res.status(400).json({
          success: false,
          message: `Cannot advance parcel from status '${parcel.status}'.`,
        });
      }

      const requestedStatus = req.body?.status;
      if (requestedStatus !== undefined) {
        const nextIndex = FLOW.indexOf(requestedStatus);
        if (nextIndex !== currentIndex + 1) {
          return res.status(400).json({
            success: false,
            message: `Invalid status transition from '${parcel.status}' to '${requestedStatus}'. Expected '${FLOW[currentIndex + 1]}'.`,
          });
        }
        parcel.status = requestedStatus;
      } else {
        parcel.status = FLOW[currentIndex + 1];
      }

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
