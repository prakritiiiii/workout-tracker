import { useAuth } from "../context/AuthContext";

export const defaultSettings = {
  weightUnit: "kg",
  lengthUnit: "cm",
  distanceUnit: "km",
  restTimerSeconds: 90,
  startingBodyWeightKg: null,
  onboardingDone: false,
};

// returns the person's settings, filling any gaps with defaults
export function useSettings() {
  const { user } = useAuth();
  return { ...defaultSettings, ...(user?.settings || {}) };
}