import mongoose from "mongoose";

const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Hub name is required."],
      trim: true,
    },
    city: {
      type: String,
      required: [true, "City is required."],
      trim: true,
    },
    pincode: {
      type: String,
      required: [true, "Pincode is required."],
      trim: true,
      match: [/^\d{6}$/, "Pincode must be a 6-digit number."],
    },
    isOperational: {
      type: Boolean,
      default: true,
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

const Hub = mongoose.model("Hub", hubSchema);
export default Hub;
