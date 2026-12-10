
import { Bell, UserCircle, LogOut } from "lucide-react";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";

function Navbar() {

  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Logout function
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">

      <h3>Welcome to AI Campus Copilot</h3>

      <div className="nav-right">

        <Bell size={22} />
        <UserCircle size={28} />

        {/* Logout button */}
        <button onClick={handleLogout} className="logout-btn">
          <LogOut size={18} />
          Logout
        </button>

      </div>

    </header>
  );
}

export default Navbar;
