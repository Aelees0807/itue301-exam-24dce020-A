import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return (
      <div className="container">
        <div className="card">
          <h2>Access Denied</h2>
          <p>
            This page requires the <strong>{requiredRole}</strong> role. You are
            logged in as <strong>{role}</strong>.
          </p>
        </div>
      </div>
    );
  }

  return children;
}