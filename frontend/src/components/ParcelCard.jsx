const STATUS_COLORS = {
  booked: "#2563eb",           // blue
  "in-transit": "#ea580c",     // orange
  "out-for-delivery": "#9333ea", // purple
  delivered: "#16a34a",        // green
  cancelled: "#6b7280",        // grey
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || "#6b7280";

  return (
    <div className="parcel-card">
      <div className="parcel-header">
        <strong>{trackingId}</strong>
        <div className="parcel-badges">
          {serviceType === "express" && (
            <span className="express-tag">EXPRESS</span>
          )}
          <span
            className="status-pill"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-body">
        <p><strong>Destination:</strong> {destinationCity}</p>
        <p><strong>Weight:</strong> {weightKg} kg</p>
        <p><strong>Service:</strong> {serviceType}</p>
        <p><strong>Charge:</strong> ₹{charge}</p>
      </div>

      {status === "booked" && (
        <div className="parcel-actions">
          <button
            type="button"
            className="btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}