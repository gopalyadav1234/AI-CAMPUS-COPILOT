
import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
import { loginUser } from "../Services/AuthService.js";

function Login() {

  // Email aur password store karna
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Loading aur error message manage karna
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // AuthContext se login function lena
  const { login } = useContext(AuthContext);

  const navigate = useNavigate();

  // Login form submit karna
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      // Backend se email aur password verify karna
      const data = await loginUser(
        email.trim().toLowerCase(),
        password
      );

      // Backend response check karna
      if (!data.success || !data.token || !data.user) {
        throw new Error(
          data.message || "Invalid login response"
        );
      }

      // JWT token aur user details save karna
      const loginSuccess = login(data.token, data.user);

      if (!loginSuccess) {
        throw new Error("Unable to save login details");
      }

      // Dashboard par redirect karna
      navigate("/", { replace: true });

    } catch (error) {

      // Login fail hone par error show karna
      console.error("Login Error:", error.message);
      setError(error.message || "Login failed. Please try again.");

    } finally {

      // Loading stop karna
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <h1>Welcome Back!</h1>
        <p>Login to AI Campus Copilot</p>

        <form onSubmit={handleLogin}>

          {/* Email */}
          <label>Email</label>
          <input
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {/* Password */}
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {/* Error message */}
          {error && <p>{error}</p>}

          {/* Login button */}
          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p>
          Don't have an account?
          <Link to="/register"> Register</Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
