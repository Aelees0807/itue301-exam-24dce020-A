import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const FALLBACK_HUBS = [
  { _id: "hub-1", name: "Ahmedabad Central Hub", city: "Ahmedabad" },
  { _id: "hub-2", name: "Vadodara Express Hub", city: "Vadodara" },
  { _id: "hub-3", name: "Surat Logistics Hub", city: "Surat" },
  { _id: "hub-4", name: "Rajkot Regional Hub", city: "Rajkot" },
];

export default function BookParcelPage() {
  const [hubs, setHubs] = useState(FALLBACK_HUBS);
  const [originHubId, setOriginHubId] = useState(FALLBACK_HUBS[0]._id);
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [bookedTrackingId, setBookedTrackingId] = useState("");

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    async function loadHubs() {
      try {
        const response = await apiRequest("/api/v1/hubs", {
          token,
          signal: controller.signal,
        });
        const list = Array.isArray(response)
          ? response
          : response.hubs || response.data || [];
        if (list.length > 0) {
          setHubs(list);
          const defaultHub =
            list.find((hub) => hub.isOperational !== false) || list[0];
          setOriginHubId(defaultHub._id || defaultHub.id);
        }
      } catch {
        // Keep fallback hubs if /api/v1/hubs is not exposed
      }
    }

    loadHubs();
    return () => controller.abort();
  }, [token]);

  // Derived value during render (NOT stored in separate state)
  const numericWeight = parseFloat(weightKg);
  const baseCharge = numericWeight > 0 ? 50 + 20 * numericWeight : 0;
  const estimatedCharge =
    numericWeight > 0
      ? Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge)
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setBookedTrackingId("");

    try {
      const response = await apiRequest("/api/v1/parcels", {
        method: "POST",
        token,
        body: {
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        },
      });

      const created = response.parcel || response.data || response;
      const trackingId = created.trackingId || response.trackingId;
      setBookedTrackingId(trackingId || "Booked");
      setDestinationCity("");
      setWeightKg("");
      setServiceType("standard");
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError(err.message || "Unable to book parcel. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Book a Parcel</h2>

        <form onSubmit={handleSubmit} className="form">
          <label>
            Origin Hub
            <select
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
            >
              {hubs.map((hub) => {
                const id = hub._id || hub.id;
                const cityLabel = hub.city ? `(${hub.city})` : "";
                const statusLabel =
                  hub.isOperational === false ? " — Inactive" : "";
                return (
                  <option key={id} value={id}>
                    {hub.name} {cityLabel}
                    {statusLabel}
                  </option>
                );
              })}
            </select>
          </label>

          <label>
            Destination City
            <input
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g., Surat"
              required
            />
          </label>

          <label>
            Weight (kg)
            <input
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="e.g., 2"
              required
            />
          </label>

          <label>
            Service Type
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </label>

          <div className="charge-box">
            Estimated charge: <strong>₹{estimatedCharge}</strong>
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? "Booking..." : "Book Parcel"}
          </button>
        </form>

        {bookedTrackingId && (
          <p className="success-msg">
            Parcel booked successfully! Tracking ID:{" "}
            <strong>{bookedTrackingId}</strong>{" "}
            <Link to="/my-parcels">View My Parcels</Link>
          </p>
        )}
      </div>
    </div>
  );
}
