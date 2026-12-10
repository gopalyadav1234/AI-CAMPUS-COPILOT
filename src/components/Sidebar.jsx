
import { NavLink } from "react-router-dom";

// Sidebar ke menu icons import kiye
import {
  LayoutDashboard,
  MessageCircle,
  CalendarDays,
  Brain,
  FileText,
  BookOpen,
  Briefcase,
  BarChart3,
  Settings,
  Video
} from "lucide-react";

function Sidebar() {

  // Sidebar ke sabhi menu items
  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard
    },
    {
      name: "AI Chat",
      path: "/chat",
      icon: MessageCircle
    },
    {
      name: "Study Planner",
      path: "/study",
      icon: CalendarDays
    },
    {
      name: "Smart Quiz",
      path: "/quiz",
      icon: Brain
    },
    {
      name: "Resume Builder",
      path: "/resume",
      icon: FileText
    },
    {
      name: "Resources",
      path: "/resources",
      icon: BookOpen
    },
    {
      name: "Placement Prep",
      path: "/placement",
      icon: Briefcase
    },
    {
      name: "Analytics",
      path: "/analytics",
      icon: BarChart3
    },
    {
      name: "AI Interviewer",
      path: "/interviewer",
      icon: Video
    },
    {
      // Study Room ka menu add kiya
      name: "Study Room",
      path: "/study-room",
      icon: Video
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings
    }
  ];

  return (
    <aside className="sidebar">

      {/* Project ka naam */}
      <h2>🚀 Campus Copilot</h2>

      {/* Sidebar navigation links */}
      <nav>
        {menuItems.map((item) => {

          // Current menu ka icon select kiya
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}

              // Active page ke liye active class
              className={({ isActive }) =>
                isActive ? "menu-item active" : "menu-item"
              }
            >

              {/* Menu icon show kiya */}
              <Icon size={19} />

              {/* Menu name show kiya */}
              <span>{item.name}</span>

            </NavLink>
          );
        })}
      </nav>

    </aside>
  );
}

// Sidebar export kiya
export default Sidebar;
