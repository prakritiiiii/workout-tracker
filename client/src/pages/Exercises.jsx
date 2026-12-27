import { useEffect, useMemo, useState } from "react";
import { apiRequest, isSessionError } from "../api";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import ExerciseForm from "../components/ExerciseForm";
import {
  muscleGroups,
  equipmentList,
  capitalize,
  typeLabel,
} from "../lib/exerciseOptions";
import "./Dashboard.css";

const sortByName = (list) =>
  [...list].sort((a, b) => a.name.localeCompare(b.name));

function Exercises() {
  const { token, logout } = useAuth();
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [muscle, setMuscle] = useState("");
  const [gear, setGear] = useState("");
  const [mineOnly, setMineOnly] = useState(false);

  const [selectedId, setSelectedId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiRequest("/api/exercises", { token });
        setExercises(data);
      } catch (err) {
        if (isSessionError(err)) logout();
        else setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return exercises.filter((exercise) => {
      if (mineOnly && !exercise.user) return false;
      if (muscle && exercise.muscleGroup !== muscle) return false;
      if (gear && exercise.equipment !== gear) return false;
      if (term && !exercise.name.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [exercises, search, muscle, gear, mineOnly]);

  const selected = exercises.find((exercise) => exercise._id === selectedId);
  const isFiltering = Boolean(search || muscle || gear || mineOnly);

  const clearFilters = () => {
    setSearch("");
    setMuscle("");
    setGear("");
    setMineOnly(false);
  };

  const createExercise = async (data) => {
    try {
      const saved = await apiRequest("/api/exercises", {
        method: "POST",
        body: data,
        token,
      });
      setExercises((current) => sortByName([...current, saved]));
      setCreating(false);
    } catch (err) {
      if (isSessionError(err)) logout();
      throw err;
    }
  };

  const updateExercise = async (data) => {
    try {
      const saved = await apiRequest(`/api/exercises/${editing._id}`, {
        method: "PUT",
        body: data,
        token,
      });
      setExercises((current) =>
        sortByName(current.map((item) => (item._id === saved._id ? saved : item)))
      );
      setEditing(null);
    } catch (err) {
      if (isSessionError(err)) logout();
      throw err;
    }
  };

  const deleteExercise = async (exercise) => {
    if (!window.confirm(`Delete "${exercise.name}"?`)) return;

    try {
      await apiRequest(`/api/exercises/${exercise._id}`, {
        method: "DELETE",
        token,
      });
      setExercises((current) =>
        current.filter((item) => item._id !== exercise._id)
      );
      setSelectedId(null);
    } catch (err) {
      if (isSessionError(err)) logout();
      else setError(err.message);
    }
  };

  return (
    <div className="dash">
      <div className="dash-content">
        <div className="dash-heading">
          <h1>Exercises</h1>
          <button className="primary" onClick={() => setCreating(true)}>
            + New exercise
          </button>
        </div>

        <section className="panel">
          <div className="lib-filters">
            <input
              type="search"
              placeholder="Search exercises"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={muscle} onChange={(e) => setMuscle(e.target.value)}>
              <option value="">All muscle groups</option>
              {muscleGroups.map((group) => (
                <option key={group} value={group}>
                  {capitalize(group)}
                </option>
              ))}
            </select>
            <select value={gear} onChange={(e) => setGear(e.target.value)}>
              <option value="">All equipment</option>
              {equipmentList.map((item) => (
                <option key={item} value={item}>
                  {capitalize(item)}
                </option>
              ))}
            </select>
          </div>

          <div className="lib-extra">
            <label className="check">
              <input
                type="checkbox"
                checked={mineOnly}
                onChange={(e) => setMineOnly(e.target.checked)}
              />
              Only my custom exercises
            </label>
            <span>
              Showing {filtered.length} of {exercises.length}
              {isFiltering && (
                <>
                  {" "}
                  <button type="button" onClick={clearFilters}>
                    Clear filters
                  </button>
                </>
              )}
            </span>
          </div>

          {error && <p className="error">{error}</p>}
          {loading && <p>Loading...</p>}

          {!loading && filtered.length === 0 && (
            <p>
              No exercises match.
              {mineOnly && exercises.every((item) => item.user === null)
                ? " You have not created any yet."
                : " Try a different search, or create your own."}
            </p>
          )}

          <div className="exercise-grid">
            {filtered.map((exercise) => (
              <button
                key={exercise._id}
                className="exercise-card"
                onClick={() => setSelectedId(exercise._id)}
              >
                <span className="exercise-name">{exercise.name}</span>
                <span className="tags">
                  <span className="tag">{capitalize(exercise.muscleGroup)}</span>
                  <span className="tag">{capitalize(exercise.equipment)}</span>
                  {exercise.user && <span className="tag custom">Custom</span>}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.name || ""}
      >
        {selected && (
          <>
            <div className="tags">
              <span className="tag">{capitalize(selected.muscleGroup)}</span>
              <span className="tag">{capitalize(selected.equipment)}</span>
              <span className="tag">{typeLabel(selected.type)}</span>
              {selected.user && <span className="tag custom">Custom</span>}
            </div>

            <h3>How to do it</h3>
            <p className="instructions">
              {selected.instructions || "No instructions added yet."}
            </p>

            <h3>Your history</h3>
            <p className="note">
              Your best sets and past sessions for this exercise will show here
              once you start logging workouts.
            </p>

            {selected.user && (
              <div className="modal-actions">
                <button
                  onClick={() => {
                    setEditing(selected);
                    setSelectedId(null);
                  }}
                >
                  Edit
                </button>
                <button onClick={() => deleteExercise(selected)}>Delete</button>
              </div>
            )}
          </>
        )}
      </Modal>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="New exercise"
      >
        {creating && (
          <ExerciseForm
            onSubmit={createExercise}
            onCancel={() => setCreating(false)}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit exercise"
      >
        {editing && (
          <ExerciseForm
            initial={editing}
            onSubmit={updateExercise}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}

export default Exercises;