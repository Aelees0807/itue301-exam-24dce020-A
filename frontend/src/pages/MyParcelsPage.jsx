import { useState } from "react";
import ParcelCard from "../components/ParcelCard";

const INITIAL_PARCELS = [
  {
    trackingId: "SP-1001",
    destinationCity: "Surat",
    weightKg: 2,
    serviceType: "express",
    status: "booked",
    charge: 135,
  },
  {
    trackingId: "SP-1002",
    destinationCity: "Vadodara",
    weightKg: 3,
    serviceType: "standard",
    status: "in-transit",
    charge: 110,
  },
  {
    trackingId: "SP-1003",
    destinationCity: "Rajkot",
    weightKg: 1.5,
    serviceType: "express",
    status: "out-for-delivery",
    charge: 120,
  },
  {
    trackingId: "SP-1004",
    destinationCity: "Mumbai",
    weightKg: 5,
    serviceType: "standard",
    status: "delivered",
    charge: 150,
  },
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(INITIAL_PARCELS);

  const handleCancel = (trackingId) => {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: "cancelled" }
          : parcel
      )
    );
  };

  return (
    <div className="container">
      <h2>My Parcels</h2>
      <div className="parcel-grid">
        {parcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}