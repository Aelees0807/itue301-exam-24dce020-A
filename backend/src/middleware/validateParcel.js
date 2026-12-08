const ALLOWED_SERVICE_TYPES = ["standard", "express"];

/**
 * Validates POST /api/v1/parcels request body before any database call.
 */
export default function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {};

  if (typeof destinationCity !== "string" || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: "destinationCity must be a non-empty string.",
    });
  }

  if (
    typeof weightKg !== "number" ||
    !Number.isFinite(weightKg) ||
    weightKg <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: "weightKg must be a positive number.",
    });
  }

  if (!ALLOWED_SERVICE_TYPES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'.",
    });
  }

  return next();
}
