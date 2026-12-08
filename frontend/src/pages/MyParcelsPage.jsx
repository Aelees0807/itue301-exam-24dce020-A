import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";

const STATUS_OPTIONS = [
  "All",
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    async function fetchParcels() {
      setLoading(true);
      setError("");

      try {
        const response = await apiRequest("/api/v1/parcels/my", {
          token,
          signal: controller.signal,
        });

        const list = Array.isArray(response)
          ? response
          : response.parcels || response.data || [];
        setParcels(list);
      } catch (err) {
        if (err.name === "AbortError") return;
        if (err.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        setError("Unable to load your parcels. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchParcels();

    return () => controller.abort();
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    if (cancellingId) return;
    setActionError("");
    setActionSuccess("");
    const target = parcels.find((p) => p.trackingId === trackingId);
    const parcelId = target?._id || target?.id || trackingId;
    setCancellingId(parcelId);

    try {
      const response = await apiRequest(`/api/v1/parcels/${parcelId}/cancel`, {
        method: "PATCH",
        token,
      });

      const updatedParcel = response.parcel || response.data || response;
      setParcels((prev) =>
        prev.map((parcel) =>
          parcel.trackingId === trackingId ||
          (updatedParcel._id && parcel._id === updatedParcel._id)
            ? {
                ...parcel,
                ...updatedParcel,
                originHubId: parcel.originHubId,
              }
            : parcel
        )
      );
      setActionSuccess(`Parcel ${trackingId} cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setActionError(err.message || "Unable to cancel parcel. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  // Derived filtered list at render time; full array stays in state
  const filteredParcels =
    statusFilter === "All"
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div className="container">
      <div className="page-header">
        <h2>My Parcels</h2>
        <label className="filter-bar">
          Status:
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p className="loading-msg">Loading your parcels...</p>}
      {!loading && error && <p className="error-msg">{error}</p>}
      {actionError && <p className="error-msg">{actionError}</p>}
      {actionSuccess && <p className="success-msg">{actionSuccess}</p>}

      {!loading && !error && filteredParcels.length === 0 && (
        <p className="empty-msg">No parcels found.</p>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity ?? parcel.destination}
              weightKg={parcel.weightKg ?? parcel.weight}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge ?? parcel.estimatedCharge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
