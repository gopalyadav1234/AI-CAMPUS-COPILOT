
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Chat from "./pages/Chat.jsx";
import StudyPlanner from "./pages/StudyPlanner.jsx";
import SmartQuiz from "./pages/SmartQuiz.jsx";
import Resume from "./pages/Resume.jsx";
import Resources from "./pages/Resources.jsx";
import Placement from "./pages/Placement.jsx";
import Analytics from "./pages/Analytics.jsx";
import Interviewer from "./pages/Interviewer.jsx";
import Settings from "./pages/Settings.jsx";

// Study Room page import kiya
import StudyRoom from "./pages/StudyRoom.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected pages */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/study" element={<StudyPlanner />} />
            <Route path="/quiz" element={<SmartQuiz />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/placement" element={<Placement />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/interviewer" element={<Interviewer />} />
            <Route path="/settings" element={<Settings />} />

            {/* Study Room route add kiya */}
            <Route path="/study-room" element={<StudyRoom />} />

          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
