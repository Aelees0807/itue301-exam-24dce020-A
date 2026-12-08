import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/">SwiftParcel</Link>
      </div>

      <div className="nav-links">
        {!token ? (
          <>
            <Link to="/">Login</Link>
            <Link to="/register">Register</Link>
          </>
        ) : (
          <>
            {role !== "agent" && (
              <>
                <Link to="/book">Book Parcel</Link>
                <Link to="/my-parcels">My Parcels</Link>
              </>
            )}
            {role === "agent" && <Link to="/agent">Agent Panel</Link>}
            <span className="nav-user">
              {customer?.name} ({role})
            </span>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}