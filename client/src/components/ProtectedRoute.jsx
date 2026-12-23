import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { token, loggedOutByUser } = useAuth();

  if (!token) {
    return <Navigate to={loggedOutByUser ? "/" : "/login"} replace />;
  }
  return children;
}

export default ProtectedRoute;