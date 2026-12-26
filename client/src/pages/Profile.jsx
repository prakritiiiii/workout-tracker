import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

function Profile() {
  const { user, logout } = useAuth();

  return (
    <div className="dash">
      <div className="dash-content">
        <div className="dash-heading">
          <h1>Profile</h1>
        </div>
        <section className="panel">
          <h2>Account</h2>
          <p>Name: {user?.name}</p>
          <p>Email: {user?.email}</p>
          <button onClick={() => logout(true)}>Log out</button>
        </section>
      </div>
    </div>
  );
}

export default Profile;