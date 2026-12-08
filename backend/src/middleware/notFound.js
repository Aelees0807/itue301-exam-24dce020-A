/**
 * Catch-all 404 handler for unknown routes.
 */
export default function notFound(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}
