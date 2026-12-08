/**
 * Global error handler registered last.
 * Maps Mongoose/Mongo errors to meaningful JSON and never exposes stack traces.
 */
export default function errorHandler(err, _req, res, _next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body.",
    });
  }

  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: errors.join(" "),
      errors,
    });
  }

  if (err.code === 11000) {
    const duplicateFields = Object.keys(err.keyValue || {});
    const fieldLabel = duplicateFields.length > 0 ? duplicateFields.join(", ") : "field";
    return res.status(409).json({
      success: false,
      message: `Duplicate value: ${fieldLabel} already exists.`,
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || "resource"} ID.`,
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message =
    statusCode >= 500
      ? "Internal server error"
      : err.message || "Request failed";

  return res.status(statusCode).json({
    success: false,
    message,
  });
}
