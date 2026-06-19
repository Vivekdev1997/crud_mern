import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [80, "Name must be 80 characters or fewer"]
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description must be 500 characters or fewer"],
      default: ""
    },
    quantity: {
      type: Number,
      min: [0, "Quantity cannot be negative"],
      default: 0
    }
  },
  { timestamps: true }
);

export const Item = mongoose.model("Item", itemSchema);
