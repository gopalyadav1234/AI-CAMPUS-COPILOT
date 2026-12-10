
import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";

function ProtectedRoute() {

  const { isLogin } = useContext(AuthContext);

  // Login nahi hai toh Login page par bhejo
  if (!isLogin) {
    return <Navigate to="/login" replace />;
  }

  // Login hai toh requested page dikhao
  return <Outlet />;
}

export default ProtectedRoute;
