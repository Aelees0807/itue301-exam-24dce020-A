export default function AgentPanel() {
  return (
    <div className="container">
      <div className="card">
        <h2>Delivery Agent Panel</h2>
        <p>
          Manage assigned parcel deliveries and update shipment milestones from
          this panel.
        </p>
        <div className="agent-placeholder">
          <h3>Status Updates</h3>
          <p>
            Placeholder for parcel status update controls (in-transit,
            out-for-delivery, delivered).
          </p>
        </div>
      </div>
    </div>
  );
}
