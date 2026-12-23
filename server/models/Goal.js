const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    exercise: {
      type: String,
      required: [true, "Exercise name is required"],
      trim: true,
      maxlength: [60, "Exercise name is too long"],
    },
    targetWeight: {
      type: Number,
      required: [true, "Target weight is required"],
      min: [1, "Target must be at least 1 kg"],
    },
  },
  { timestamps: true }
);

goalSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Goal", goalSchema);