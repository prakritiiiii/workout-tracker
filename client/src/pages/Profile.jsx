import { useState } from "react";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../hooks/useSettings";
import { convertWeightText, displayToKg, kgToDisplay } from "../lib/units";
import Segmented from "../components/Segmented";
import "./Dashboard.css";

const weightOptions = [
  { value: "kg", label: "kg" },
  { value: "lbs", label: "lbs" },
];
const lengthOptions = [
  { value: "cm", label: "cm" },
  { value: "in", label: "in" },
];
const distanceOptions = [
  { value: "km", label: "km" },
  { value: "mi", label: "mi" },
];
const restOptions = [
  { seconds: 0, label: "Off" },
  { seconds: 30, label: "30 seconds" },
  { seconds: 60, label: "1 minute" },
  { seconds: 90, label: "1 min 30 s" },
  { seconds: 120, label: "2 minutes" },
  { seconds: 180, label: "3 minutes" },
  { seconds: 300, label: "5 minutes" },
];

function Profile() {
  const { user, token, logout, updateUser } = useAuth();
  const settings = useSettings();

  const [weightUnit, setWeightUnit] = useState(settings.weightUnit);
  const [lengthUnit, setLengthUnit] = useState(settings.lengthUnit);
  const [distanceUnit, setDistanceUnit] = useState(settings.distanceUnit);
  const [restSeconds, setRestSeconds] = useState(settings.restTimerSeconds);
  const [bodyWeight, setBodyWeight] = useState(
    String(kgToDisplay(settings.startingBodyWeightKg, settings.weightUnit))
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const changeWeightUnit = (next) => {
    setBodyWeight(convertWeightText(bodyWeight, weightUnit, next));
    setWeightUnit(next);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const kg = displayToKg(bodyWeight, weightUnit);
    setSaving(true);

    try {
      const data = await apiRequest("/api/settings", {
        method: "PUT",
        token,
        body: {
          weightUnit,
          lengthUnit,
          distanceUnit,
          restTimerSeconds: Number(restSeconds),
          startingBodyWeightKg: kg === null ? null : Math.round(kg * 10) / 10,
        },
      });
      updateUser(data.user);
      setMessage("Saved");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dash">
      <div className="dash-content narrow">
        <div className="dash-heading">
          <h1>Profile</h1>
        </div>

        <section className="panel">
          <h2>Account</h2>
          <p>Name: {user?.name}</p>
          <p>Email: {user?.email}</p>
          <button onClick={() => logout(true)}>Log out</button>
        </section>

        <section className="panel" style={{ marginTop: 24 }}>
          <h2>Preferences</h2>

          <form onSubmit={handleSave}>
            <div className="setting-row">
              <label>Weight unit</label>
              <Segmented
                label="Weight unit"
                options={weightOptions}
                value={weightUnit}
                onChange={changeWeightUnit}
              />
            </div>

            <div className="setting-row">
              <label>Body measurements</label>
              <Segmented
                label="Length unit"
                options={lengthOptions}
                value={lengthUnit}
                onChange={setLengthUnit}
              />
            </div>

            <div className="setting-row">
              <label>Distance</label>
              <Segmented
                label="Distance unit"
                options={distanceOptions}
                value={distanceUnit}
                onChange={setDistanceUnit}
              />
            </div>

            <div className="setting-row">
              <label htmlFor="rest">Default rest timer</label>
              <select
                id="rest"
                value={restSeconds}
                onChange={(e) => setRestSeconds(e.target.value)}
              >
                {restOptions.map((option) => (
                  <option key={option.seconds} value={option.seconds}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="setting-row">
              <label htmlFor="body-weight">Starting body weight ({weightUnit})</label>
              <input
                id="body-weight"
                type="number"
                min="0"
                step="0.1"
                placeholder="Optional"
                value={bodyWeight}
                onChange={(e) => setBodyWeight(e.target.value)}
              />
            </div>

            {error && <p className="error">{error}</p>}

            <div className="settings-actions">
              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save preferences"}
              </button>
              {message && <p className="saved">{message}</p>}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Profile;