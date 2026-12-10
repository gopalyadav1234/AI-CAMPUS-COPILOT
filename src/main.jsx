
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import AuthProvider from "./context/AuthContext.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>

    {/* Puri application ko AuthProvider ke andar rakha */}
    <AuthProvider>
      <App />
    </AuthProvider>

  </React.StrictMode>
);
