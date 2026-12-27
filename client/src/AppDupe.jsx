import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import ComingSoon from "./pages/ComingSoon";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthLayout from "./components/AuthLayout";
import AppShell from "./components/AppShell";
import Exercises from "./pages/Exercises";

function AppDupe() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/exercises" element={<Exercises />} />
        <Route
          path="/workout"
          element={
            <ComingSoon title="Workout">
              Starting and logging workouts comes in the next phase.
            </ComingSoon>
          }
        />
        <Route
          path="/routines"
          element={
            <ComingSoon title="Routines">
              Saved routines and starter templates will live here.
            </ComingSoon>
          }
        />
        <Route
          path="/history"
          element={
            <ComingSoon title="History">
              Your past workouts, as a feed and a calendar, will show here.
            </ComingSoon>
          }
        />
        <Route
          path="/progress"
          element={
            <ComingSoon title="Progress">
              Charts, personal records and weekly volume will show here.
            </ComingSoon>
          }
        />
        <Route path="/profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}

export default AppDupe;