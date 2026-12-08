import mongoose from "mongoose";

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    originHub: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hub",
      required: true,
    },
    destinationCity: {
      type: String,
      required: true,
      trim: true,
    },
    weightKg: {
      type: Number,
      required: true,
      min: 0.1,
    },
    serviceType: {
      type: String,
      enum: ["standard", "express"],
      required: true,
    },
    status: {
      type: String,
      enum: [
        "booked",
        "in-transit",
        "out-for-delivery",
        "delivered",
        "cancelled",
      ],
      default: "booked",
    },
    charge: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Parcel = mongoose.model("Parcel", parcelSchema);
export default Parcel;
