import { useState } from "react";

const SAMPLE_HUBS = [
  { _id: "hub-1", name: "Ahmedabad Central Hub", city: "Ahmedabad" },
  { _id: "hub-2", name: "Vadodara Express Hub", city: "Vadodara" },
  { _id: "hub-3", name: "Surat Logistics Hub", city: "Surat" },
  { _id: "hub-4", name: "Rajkot Regional Hub", city: "Rajkot" },
];

export default function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState(SAMPLE_HUBS[0]._id);
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");
  const [message, setMessage] = useState("");

  // Derived value during render (NOT stored in separate state)
  const numericWeight = parseFloat(weightKg);
  const baseCharge = numericWeight > 0 ? 50 + 20 * numericWeight : 0;
  const estimatedCharge =
    numericWeight > 0
      ? Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge)
      : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage(
      `Parcel booked from ${originHubId} to ${destinationCity} (${weightKg} kg, ${serviceType}) — ₹${estimatedCharge}`
    );
    setDestinationCity("");
    setWeightKg("");
    setServiceType("standard");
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
              {SAMPLE_HUBS.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} ({hub.city})
                </option>
              ))}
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

          <button type="submit" className="btn-primary">
            Book Parcel
          </button>
        </form>

        {message && <p className="success-msg">{message}</p>}
      </div>
    </div>
  );
}