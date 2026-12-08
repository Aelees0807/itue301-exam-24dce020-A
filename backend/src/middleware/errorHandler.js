/**
 * Global error handler registered last.
 * Never exposes stack traces in the response payload.
 */
export default function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error";

  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON request body.";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier.";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Duplicate value conflicts with an existing record.";
  } else if (statusCode >= 500) {
    message = "Internal server error";
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
}
