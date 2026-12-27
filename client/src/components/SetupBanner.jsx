import { useState } from "react";
import { motion } from "motion/react";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../hooks/useSettings";
import { convertWeightText, displayToKg } from "../lib/units";
import Segmented from "./Segmented";

const unitOptions = [
  { value: "kg", label: "kg" },
  { value: "lbs", label: "lbs" },
];

function SetupBanner() {
  const { token, updateUser } = useAuth();
  const settings = useSettings();
  const [unit, setUnit] = useState(settings.weightUnit);
  const [bodyWeight, setBodyWeight] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const changeUnit = (next) => {
    setBodyWeight(convertWeightText(bodyWeight, unit, next));
    setUnit(next);
  };

  const save = async (skip) => {
    setError("");
    const body = { onboardingDone: true };

    if (!skip) {
      body.weightUnit = unit;
      const kg = displayToKg(bodyWeight, unit);
      if (kg !== null) body.startingBodyWeightKg = Math.round(kg * 10) / 10;
    }

    setSaving(true);
    try {
      const data = await apiRequest("/api/settings", {
        method: "PUT",
        body,
        token,
      });
      updateUser(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.section
      className="setup-banner"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{
        opacity: 0,
        height: 0,
        marginBottom: 0,
        paddingTop: 0,
        paddingBottom: 0,
      }}
      transition={{ duration: 0.3 }}
    >
      <h2>Quick setup</h2>
      <p>Pick your weight unit and, if you like, your body weight. You can change both later in Profile.</p>

      <div className="setup-row">
        <Segmented
          label="Weight unit"
          options={unitOptions}
          value={unit}
          onChange={changeUnit}
        />
        <input
          type="number"
          min="0"
          step="0.1"
          placeholder={`Body weight in ${unit} (optional)`}
          value={bodyWeight}
          onChange={(e) => setBodyWeight(e.target.value)}
        />
      </div>

      {error && <p className="error">{error}</p>}

      <div className="setup-actions">
        <button className="primary" onClick={() => save(false)} disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </button>
        <button onClick={() => save(true)} disabled={saving}>
          Skip for now
        </button>
      </div>
    </motion.section>
  );
}

export default SetupBanner;