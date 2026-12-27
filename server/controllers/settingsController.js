const User = require("../models/User");
const publicUser = require("../utils/publicUser");

const choices = {
  weightUnit: ["kg", "lbs"],
  lengthUnit: ["cm", "in"],
  distanceUnit: ["km", "mi"],
};

const updateSettings = async (req, res) => {
  try {
    const body = req.body || {};
    const set = {};
    const unset = {};

    for (const [field, allowed] of Object.entries(choices)) {
      if (body[field] === undefined) continue;

      if (!allowed.includes(body[field])) {
        return res
          .status(400)
          .json({ message: `${field} must be one of: ${allowed.join(", ")}` });
      }
      set[`settings.${field}`] = body[field];
    }

    if (body.restTimerSeconds !== undefined) {
      const seconds = body.restTimerSeconds;
      if (!Number.isInteger(seconds) || seconds < 0 || seconds > 600) {
        return res.status(400).json({
          message: "Rest timer must be a whole number between 0 and 600 seconds",
        });
      }
      set["settings.restTimerSeconds"] = seconds;
    }

    if (body.startingBodyWeightKg !== undefined) {
      const weight = body.startingBodyWeightKg;

      if (weight === null) {
        unset["settings.startingBodyWeightKg"] = "";
      } else if (
        typeof weight !== "number" ||
        !Number.isFinite(weight) ||
        weight < 20 ||
        weight > 500
      ) {
        return res
          .status(400)
          .json({ message: "Body weight must be between 20 and 500 kg" });
      } else {
        set["settings.startingBodyWeightKg"] = weight;
      }
    }

    if (body.onboardingDone !== undefined) {
      if (typeof body.onboardingDone !== "boolean") {
        return res
          .status(400)
          .json({ message: "onboardingDone must be true or false" });
      }
      set["settings.onboardingDone"] = body.onboardingDone;
    }

    const operation = {};
    if (Object.keys(set).length) operation.$set = set;
    if (Object.keys(unset).length) operation.$unset = unset;

    if (!Object.keys(operation).length) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    const user = await User.findByIdAndUpdate(req.user._id, operation, {
      new: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user: publicUser(user) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong, please try again" });
  }
};

module.exports = { updateSettings };