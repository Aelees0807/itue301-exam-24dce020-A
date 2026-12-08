/**
 * Role-based access guard. Returns 403 if req.user.role is not in allowed roles.
 */
export default function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: insufficient permissions.",
      });
    }
    return next();
  };
}
