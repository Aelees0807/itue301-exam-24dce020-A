import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

const STATUS_COLORS = {
  booked: "#2563eb",
  "in-transit": "#ea580c",
  "out-for-delivery": "#9333ea",
  delivered: "#16a34a",
  cancelled: "#6b7280",
};

function getNextStatus(currentStatus) {
  const idx = FLOW.indexOf(currentStatus);
  if (idx === -1 || idx >= FLOW.length - 1) return null;
  return FLOW[idx + 1];
}

export default function AgentPanel() {
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    async function loadAgentData() {
      setLoading(true);
      setError("");

      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          apiRequest("/api/v1/parcels", { token, signal: controller.signal }),
          apiRequest("/api/v1/hubs", { signal: controller.signal }),
        ]);

        setParcels(parcelsRes.parcels || []);
        setHubs(hubsRes.hubs || []);
      } catch (err) {
        if (err.name === "AbortError") return;
        if (err.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        setError(err.message || "Unable to load agent dashboard data.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadAgentData();
    return () => controller.abort();
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (parcel) => {
    const nextStatus = getNextStatus(parcel.status);
    if (!nextStatus) return;

    setBusyId(parcel._id);
    setError("");

    try {
      const response = await apiRequest(`/api/v1/parcels/${parcel._id}/status`, {
        method: "PATCH",
        token,
        body: { status: nextStatus },
      });

      const updated = response.parcel;
      setParcels((prev) =>
        prev.map((item) =>
          item._id === parcel._id ? { ...item, status: updated.status } : item
        )
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError(err.message || "Unable to update parcel status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleHub = async (hub) => {
    setBusyId(hub._id);
    setError("");

    try {
      const response = await apiRequest(`/api/v1/hubs/${hub._id}`, {
        method: "PATCH",
        token,
      });

      const updated = response.hub;
      setHubs((prev) =>
        prev.map((item) => (item._id === hub._id ? updated : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError(err.message || "Unable to toggle hub status.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Delivery Agent Panel</h2>
        <p>
          Manage parcel delivery milestones and operational status of dispatch
          hubs.
        </p>

        {loading && <p className="loading-msg">Loading agent tools…</p>}
        {error && <p className="error-msg">{error}</p>}

        {!loading && (
          <>
            <section className="agent-section">
              <h3>Status Updates</h3>
              {parcels.length === 0 ? (
                <p className="empty-msg">No parcels booked yet.</p>
              ) : (
                <div className="parcel-grid">
                  {parcels.map((parcel) => {
                    const nextStatus = getNextStatus(parcel.status);
                    const badgeColor = STATUS_COLORS[parcel.status] || "#6b7280";

                    return (
                      <div key={parcel._id} className="parcel-card">
                        <div className="parcel-header">
                          <strong>{parcel.trackingId}</strong>
                          <span
                            className="status-pill"
                            style={{ backgroundColor: badgeColor }}
                          >
                            {parcel.status}
                          </span>
                        </div>

                        <div className="parcel-body">
                          <p>
                            <strong>Customer:</strong>{" "}
                            {parcel.customerId?.name || "Customer"}
                          </p>
                          <p>
                            <strong>Route:</strong>{" "}
                            {parcel.originHubId?.city || "Hub"} →{" "}
                            {parcel.destinationCity}
                          </p>
                          <p>
                            <strong>Weight:</strong> {parcel.weightKg} kg (
                            {parcel.serviceType})
                          </p>
                          <p>
                            <strong>Charge:</strong> ₹{parcel.charge}
                          </p>
                        </div>

                        {nextStatus && (
                          <div className="parcel-actions">
                            <button
                              className="btn-primary"
                              disabled={busyId === parcel._id}
                              onClick={() => handleAdvanceStatus(parcel)}
                            >
                              {busyId === parcel._id
                                ? "Updating..."
                                : `Move to ${nextStatus}`}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="agent-section">
              <h3>Hub Operations</h3>
              <div className="hub-list">
                {hubs.map((hub) => (
                  <div key={hub._id} className="hub-row">
                    <div>
                      <strong>{hub.name}</strong> ({hub.city} — {hub.pincode})
                      <span
                        className="hub-badge"
                        style={{
                          backgroundColor: hub.isOperational
                            ? "#16a34a"
                            : "#dc2626",
                        }}
                      >
                        {hub.isOperational ? "Operational" : "Inactive"}
                      </span>
                    </div>
                    <button
                      className={hub.isOperational ? "btn-danger" : "btn-primary"}
                      disabled={busyId === hub._id}
                      onClick={() => handleToggleHub(hub)}
                    >
                      {busyId === hub._id
                        ? "Saving..."
                        : hub.isOperational
                        ? "Deactivate"
                        : "Activate"}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
