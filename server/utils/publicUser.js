const defaults = {
  weightUnit: "kg",
  lengthUnit: "cm",
  distanceUnit: "km",
  restTimerSeconds: 90,
  startingBodyWeightKg: null,
  onboardingDone: false,
};

function publicUser(user) {
  const plain = user.toObject ? user.toObject() : user;

  return {
    id: plain._id,
    name: plain.name,
    email: plain.email,
    settings: { ...defaults, ...(plain.settings || {}) },
  };
}

module.exports = publicUser;