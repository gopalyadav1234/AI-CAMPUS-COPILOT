
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { Outlet } from "react-router-dom";

// Layout component
function Layout() {

  return (

    // Pure dashboard ka main container
    <div className="layout">

      {/* Left side mein Sidebar */}
      <Sidebar />

      {/* Right side ka content area */}
      <div className="main-area">

        {/* Top par Navbar */}
        <Navbar />

        {/* Yahan selected page show hoga */}
        <main className="page-content">
          <Outlet />
        </main>

      </div>

    </div>

  );
}

export default Layout;
