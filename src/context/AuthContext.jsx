
import { createContext, useState } from "react";

export const AuthContext = createContext();

function AuthProvider({ children }) {

  // Saved login details check karna
  const [isLogin, setIsLogin] = useState(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    return !!(token && user);
  });

  // User login
  const login = (token, user) => {
    if (!token || typeof token !== "string" || !user) {
      console.error("Invalid login details");
      return false;
    }

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    setIsLogin(true);

    return true;
  };

  // User logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setIsLogin(false);
  };

  return (
    <AuthContext.Provider
      value={{ isLogin, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
