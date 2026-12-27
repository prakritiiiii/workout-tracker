const KG_PER_LB = 0.45359237;
const CM_PER_IN = 2.54;
const KM_PER_MI = 1.609344;

const round = (value, digits = 1) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

const isEmpty = (value) => value === null || value === undefined || value === "";

// Weights, lengths and distances are always stored in kg, cm and km.
// These helpers convert them for the screen, and back for saving.

export const kgToDisplay = (kg, unit) => {
  if (isEmpty(kg)) return "";
  return round(unit === "lbs" ? kg / KG_PER_LB : kg);
};

export const displayToKg = (value, unit) => {
  const number = Number(value);
  if (isEmpty(value) || !Number.isFinite(number)) return null;
  return unit === "lbs" ? number * KG_PER_LB : number;
};

export const formatWeight = (kg, unit) => `${kgToDisplay(kg, unit)} ${unit}`;

// used when someone flips the unit in a form that already holds a number
export const convertWeightText = (text, fromUnit, toUnit) => {
  const kg = displayToKg(text, fromUnit);
  return kg === null ? "" : String(kgToDisplay(kg, toUnit));
};

export const cmToDisplay = (cm, unit) => {
  if (isEmpty(cm)) return "";
  return round(unit === "in" ? cm / CM_PER_IN : cm);
};

export const displayToCm = (value, unit) => {
  const number = Number(value);
  if (isEmpty(value) || !Number.isFinite(number)) return null;
  return unit === "in" ? number * CM_PER_IN : number;
};

export const kmToDisplay = (km, unit) => {
  if (isEmpty(km)) return "";
  return round(unit === "mi" ? km / KM_PER_MI : km, 2);
};

export const displayToKm = (value, unit) => {
  const number = Number(value);
  if (isEmpty(value) || !Number.isFinite(number)) return null;
  return unit === "mi" ? number * KM_PER_MI : number;
};