import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const metrics = {
  weight: "Max weight (kg)",
  reps: "Total reps",
  volume: "Total volume (kg)",
};

const formatDay = (dateString) =>
  new Date(dateString).toLocaleDateString(undefined, {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  });

function Progress({ workouts }) {
  const [selected, setSelected] = useState("");
  const [metric, setMetric] = useState("weight");

  // every exercise name used so far, grouped without caring about capitals
  const exerciseNames = useMemo(() => {
    const names = new Map();
    workouts.forEach((workout) => {
      workout.exercises.forEach((exercise) => {
        const key = exercise.name.trim().toLowerCase();
        if (!names.has(key)) names.set(key, exercise.name.trim());
      });
    });
    return [...names.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [workouts]);

  const activeKey = exerciseNames.some(([key]) => key === selected)
    ? selected
    : exerciseNames[0]?.[0];

  // one point per day for the chosen exercise
  const chartData = useMemo(() => {
    if (!activeKey) return [];
    const byDay = new Map();

    workouts.forEach((workout) => {
      const day = workout.date.slice(0, 10);
      workout.exercises.forEach((exercise) => {
        if (exercise.name.trim().toLowerCase() !== activeKey) return;

        const entry = byDay.get(day) || { day, weight: 0, reps: 0, volume: 0 };
        entry.weight = Math.max(entry.weight, exercise.weight);
        entry.reps += exercise.sets * exercise.reps;
        entry.volume += exercise.sets * exercise.reps * exercise.weight;
        byDay.set(day, entry);
      });
    });

    return [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day));
  }, [workouts, activeKey]);

  const stats = useMemo(() => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    let lastWeek = 0;
    let volume = 0;
    workouts.forEach((workout) => {
      if (new Date(workout.date) >= weekAgo) lastWeek += 1;
      workout.exercises.forEach((exercise) => {
        volume += exercise.sets * exercise.reps * exercise.weight;
      });
    });

    return { total: workouts.length, lastWeek, volume: Math.round(volume) };
  }, [workouts]);

  if (workouts.length === 0) return null;

  return (
    <div className="progress">
      <h2>Your progress</h2>

      <div className="stats">
        <div className="stat-card">
          <strong>{stats.total}</strong>
          <span>Total workouts</span>
        </div>
        <div className="stat-card">
          <strong>{stats.lastWeek}</strong>
          <span>Last 7 days</span>
        </div>
        <div className="stat-card">
          <strong>{stats.volume.toLocaleString()}</strong>
          <span>Total kg lifted</span>
        </div>
      </div>

      <div className="progress-controls">
        <select value={activeKey} onChange={(e) => setSelected(e.target.value)}>
          {exerciseNames.map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>

        <select value={metric} onChange={(e) => setMetric(e.target.value)}>
          {Object.entries(metrics).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.12)" />
            <XAxis
              dataKey="day"
              tickFormatter={formatDay}
              tick={{ fill: "#a1a1aa", fontSize: 12 }}
              stroke="rgba(255,255,255,0.2)"
            />
            <YAxis
              width={50}
              tick={{ fill: "#a1a1aa", fontSize: 12 }}
              stroke="rgba(255,255,255,0.2)"
            />
            <Tooltip
              labelFormatter={formatDay}
              contentStyle={{
                background: "#16161a",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 8,
              }}
              labelStyle={{ color: "#fff" }}
            />
            <Line
              type="monotone"
              dataKey={metric}
              name={metrics[metric]}
              stroke="#e5232e"
              strokeWidth={2}
              dot={{ r: 4, fill: "#e5232e" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default Progress;