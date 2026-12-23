import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import WorkoutForm from "../components/WorkoutForm";
import WorkoutFilters from "../components/WorkoutFilters";
import Progress from "../components/Progress";
import Goals from "../components/Goals";
import Recommendations from "../components/Recommendations";
import "./Dashboard.css";

const sortByDate = (list) =>
  [...list].sort((a, b) => new Date(b.date) - new Date(a.date));

const emptyFilters = { search: "", exercise: "", from: "", to: "" };

function Dashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [workouts, setWorkouts] = useState([]);
  const [goals, setGoals] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleSessionError = (err) => {
    if (err.message.includes("log in again") || err.message === "Not logged in") {
      logout();
      navigate("/login");
      return true;
    }
    return false;
  };

    useEffect(() => {
    const loadData = async () => {
      try {
        const [workoutData, goalData] = await Promise.all([
          apiRequest("/api/workouts", { token }),
          apiRequest("/api/goals", { token }),
        ]);
        setWorkouts(workoutData);
        setGoals(goalData);
      } catch (err) {
        if (!handleSessionError(err)) setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const addWorkout = async (workoutData) => {
    try {
      const saved = await apiRequest("/api/workouts", {
        method: "POST",
        body: workoutData,
        token,
      });
      setWorkouts(sortByDate([saved, ...workouts]));
    } catch (err) {
      handleSessionError(err);
      throw err;
    }
  };

  const updateWorkout = async (id, workoutData) => {
    try {
      const saved = await apiRequest(`/api/workouts/${id}`, {
        method: "PUT",
        body: workoutData,
        token,
      });
      setWorkouts(
        sortByDate(workouts.map((workout) => (workout._id === id ? saved : workout)))
      );
      setEditingId(null);
    } catch (err) {
      handleSessionError(err);
      throw err;
    }
  };

  const deleteWorkout = async (id) => {
    if (!window.confirm("Delete this workout?")) return;

    try {
      await apiRequest(`/api/workouts/${id}`, { method: "DELETE", token });
      setWorkouts(workouts.filter((workout) => workout._id !== id));
    } catch (err) {
      if (!handleSessionError(err)) setError(err.message);
    }
  };

  const handleLogout = () => {
    logout(true); // Pass true to indicate user-initiated logout
  };
  //workoutFilters logic added below

  // every exercise name used so far, for the filter drop-down
  const exerciseNames = useMemo(() => {
    const names = new Map();
    workouts.forEach((workout) => {
      workout.exercises.forEach((item) => {
        const key = item.name.trim().toLowerCase();
        if (!names.has(key)) names.set(key, item.name.trim());
      });
    });
    return [...names.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [workouts]);

  // the workouts that match what the user typed or picked
  const filteredWorkouts = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    return workouts.filter((workout) => {
      const day = workout.date.slice(0, 10);
      if (filters.from && day < filters.from) return false;
      if (filters.to && day > filters.to) return false;

      if (filters.exercise) {
        const hasExercise = workout.exercises.some(
          (item) => item.name.trim().toLowerCase() === filters.exercise
        );
        if (!hasExercise) return false;
      }

      if (search) {
        const text = [
          workout.title,
          workout.notes,
          ...workout.exercises.map((item) => item.name),
        ]
          .join(" ")
          .toLowerCase();
        if (!text.includes(search)) return false;
      }

      return true;
    });
  }, [workouts, filters]);

  return (
    <div className="dash">
      <header className="dash-top">
        <Link to="/" className="dash-logo">
          <span className="dash-logo-mark">LM</span>
          LiftMetrics
        </Link>

        <div className="dash-user">
          <span>Hi, {user?.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <div className="dash-content">
        <div className="dash-heading">
          <h1>Dashboard</h1>
          <button className="primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Close" : "+ Log a workout"}
          </button>
        </div>

        <div className="dash-grid">
          <main className="dash-main">
            {showForm && (
              <div className="panel">
                <WorkoutForm
                  onSubmit={addWorkout}
                  onCancel={() => setShowForm(false)}
                />
              </div>
            )}

            <Progress workouts={workouts} />

            <section className="panel">
              <h2>Your workouts</h2>
              {error && <p className="error">{error}</p>}
              {loading && <p>Loading...</p>}
              {!loading && workouts.length === 0 && (
                <p>No workouts yet. Press "+ Log a workout" to add your first one.</p>
              )}

              {workouts.length > 0 && (
                <WorkoutFilters
                  filters={filters}
                  onChange={setFilters}
                  exerciseNames={exerciseNames}
                  onClear={() => setFilters(emptyFilters)}
                  shown={filteredWorkouts.length}
                  total={workouts.length}
                />
              )}

              {workouts.length > 0 && filteredWorkouts.length === 0 && (
                <p>No workouts match your filters.</p>
              )}

              {filteredWorkouts.map((workout) =>
                editingId === workout._id ? (
                  <div className="workout-card" key={workout._id}>
                    <WorkoutForm
                      initialWorkout={workout}
                      onSubmit={(data) => updateWorkout(workout._id, data)}
                      onCancel={() => setEditingId(null)}
                    />
                  </div>
                ) : (
                  <div className="workout-card" key={workout._id}>
                    <h3>{workout.title}</h3>
                    <p className="date">
                      {new Date(workout.date).toLocaleDateString(undefined, {
                        timeZone: "UTC",
                      })}
                    </p>
                    <ul>
                      {workout.exercises.map((exercise, index) => (
                        <li key={index}>
                          {exercise.name}: {exercise.sets} x {exercise.reps}
                          {exercise.weight > 0 && ` at ${exercise.weight} kg`}
                        </li>
                      ))}
                    </ul>
                    {workout.notes && <p>Notes: {workout.notes}</p>}
                    <div className="card-actions">
                      <button onClick={() => setEditingId(workout._id)}>Edit</button>
                      <button onClick={() => deleteWorkout(workout._id)}>Delete</button>
                    </div>
                  </div>
                )
              )}
            </section>
          </main>

          <aside className="dash-side">
            <Recommendations workouts={workouts} goals={goals} />
            <Goals
              goals={goals}
              setGoals={setGoals}
              workouts={workouts}
              onAuthError={handleSessionError}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;