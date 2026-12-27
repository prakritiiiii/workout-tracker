const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
    },
    googleId: { type: String, unique: true, sparse: true },
    settings: {
      weightUnit: { type: String, enum: ["kg", "lbs"], default: "kg" },
      lengthUnit: { type: String, enum: ["cm", "in"], default: "cm" },
      distanceUnit: { type: String, enum: ["km", "mi"], default: "km" },
      restTimerSeconds: { type: Number, min: 0, max: 600, default: 90 },
      startingBodyWeightKg: { type: Number, min: 20, max: 500 },
      onboardingDone: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);