
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Clock,
  Trophy,
  Target,
  MessageCircle,
  CalendarDays,
  Brain,
  FileText,
  BriefcaseBusiness,
  Bot,
  BookMarked,
  ArrowUpRight,
  CheckCircle,
  Circle,
  GraduationCap,
  ChartNoAxesCombined
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

import {
  getDashboardData,
  getDashboardAnalytics,
  getDashboardTasks,
  getDashboardQuizAnalytics
} from "../Services/DashboardService";

function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [todayTasks, setTodayTasks] = useState([]);
  const [quizAnalytics, setQuizAnalytics] = useState({
    averageScore: 0,
    totalAttempts: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [dashboard, analytics, tasks, quizData] =
          await Promise.all([
            getDashboardData(),
            getDashboardAnalytics(),
            getDashboardTasks(),
            getDashboardQuizAnalytics()
          ]);

        setDashboardData({
          ...dashboard,
          overview: {
            ...(dashboard.overview || {}),
            totalStudyHours: analytics.totalHours || 0
          }
        });

        setQuizAnalytics({
          averageScore: quizData.averageScore || 0,
          totalAttempts: quizData.totalAttempts || 0
        });

        const graph = analytics.graphData || [];

        setWeeklyData(
          graph.map((item) => ({
            day: new Date(`${item.date}T12:00:00`).toLocaleDateString(
              "en-US",
              { weekday: "short" }
            ),
            hours: item.hours
          }))
        );

        const allTasks = Array.isArray(tasks)
          ? tasks
          : tasks.studyPlans || tasks.plans || tasks.tasks || tasks.data || [];

        const today = new Date();
        const todayKey = [
          today.getFullYear(),
          String(today.getMonth() + 1).padStart(2, "0"),
          String(today.getDate()).padStart(2, "0")
        ].join("-");

        const filteredTasks = allTasks.filter((task) => {
          const taskDate = String(task.studyDate).slice(0, 10);
          return taskDate === todayKey;
        });

        setTodayTasks(filteredTasks);
        setError("");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const overview = dashboardData?.overview || {};

  const stats = [
    {
      title: "Study Hours",
      value: `${overview.totalStudyHours ?? 0} hrs`,
      subtitle: "Total completed study",
      icon: <Clock />,
      color: "cyan"
    },
    {
      title: "Quiz Performance",
      value: `${quizAnalytics.averageScore}%`,
      subtitle: `Based on ${quizAnalytics.totalAttempts} quiz attempts`,
      icon: <Trophy />,
      color: "pink"
    },
    {
      title: "Tasks Completed",
      value: `${overview.completedTasks ?? 0}/${overview.totalTasks ?? 0}`,
      subtitle: "Completed tasks",
      icon: <CheckCircle />,
      color: "green"
    }
  ];

  const learningTools = [
    {
      title: "AI Chat",
      description: "Ask questions and clear your doubts",
      path: "/chat",
      icon: <MessageCircle />,
      color: "cyan"
    },
    {
      title: "Study Planner",
      description: "Plan and manage your daily studies",
      path: "/study",
      icon: <CalendarDays />,
      color: "purple"
    },
    {
      title: "Smart Quiz",
      description: "Test your knowledge with quizzes",
      path: "/quiz",
      icon: <Brain />,
      color: "pink"
    },
    {
      title: "Learning Resources",
      description: "Explore notes, tutorials and videos",
      path: "/resources",
      icon: <BookMarked />,
      color: "green"
    }
  ];

  const careerTools = [
    {
      title: "Resume Builder",
      description: "Create your professional resume",
      path: "/resume",
      icon: <FileText />
    },
    {
      title: "Placement Prep",
      description: "Prepare for placement opportunities",
      path: "/placement",
      icon: <BriefcaseBusiness />
    },
    {
      title: "AI Interviewer",
      description: "Practice your interview skills",
      path: "/interviewer",
      icon: <Bot />
    }
  ];

  const userName = localStorage.getItem("name") || "Student";

  return (
    <div className="student-dashboard">

      <div className="student-welcome">
        <div className="welcome-content">

          <span className="welcome-label">
            <GraduationCap size={16} />
            STUDENT LEARNING DASHBOARD
          </span>

          <h1>Welcome Back, {userName}! 👋</h1>

          <p>
            Your learning journey starts here.
            Keep practicing and achieve your goals.
          </p>

          <Link to="/study" className="welcome-button">
            View Study Plan
            <ArrowUpRight size={18} />
          </Link>

        </div>

        <div className="welcome-icon">
          <GraduationCap size={100} />
        </div>
      </div>

      <div className="student-stats">
        {stats.map((item, index) => (
          <div
            className={`student-stat-card ${item.color}`}
            key={index}
          >
            <div className="student-stat-icon">
              {item.icon}
            </div>

            <div>
              <p>{item.title}</p>
              <h2>{loading ? "..." : item.value}</h2>
              <span>{item.subtitle}</span>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <p>{error}</p>
      )}

      <section className="student-section">

        <div className="student-section-heading">
          <div>
            <h2>My Learning Tools</h2>
            <p>Everything you need for better learning.</p>
          </div>
        </div>

        <div className="learning-tools-grid">
          {learningTools.map((tool, index) => (
            <Link
              to={tool.path}
              className="learning-tool-card"
              key={index}
            >
              <div className={`learning-tool-icon ${tool.color}`}>
                {tool.icon}
              </div>

              <div className="learning-tool-info">
                <h3>{tool.title}</h3>
                <p>{tool.description}</p>
              </div>

              <ArrowUpRight size={19} className="tool-arrow" />
            </Link>
          ))}
        </div>

      </section>

      <div className="student-dashboard-bottom">

        <div className="student-dashboard-panel">

          <div className="student-section-heading">
            <div>
              <h2>Weekly Study Activity</h2>
              <p>Track your daily study hours.</p>
            </div>

            <ChartNoAxesCombined color="#06B6D4" size={24} />
          </div>

          <div className="student-chart">
            {loading ? (
              <p>Loading study activity...</p>
            ) : error ? (
              <p>{error}</p>
            ) : weeklyData.length === 0 ? (
              <p>No study activity available yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={weeklyData}>
                  <CartesianGrid
                    stroke="#ffffff12"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="day"
                    stroke="#9CA3AF"
                    tickLine={false}
                  />

                  <YAxis
                    stroke="#9CA3AF"
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: "#111827",
                      border: "1px solid #7C3AED",
                      borderRadius: "10px",
                      color: "#ffffff"
                    }}
                  />

                  <Bar
                    dataKey="hours"
                    fill="#7C3AED"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

        </div>

        <div className="student-dashboard-panel">

          <div className="student-section-heading">
            <div>
              <h2>Today's Study Plan</h2>
              <p>Stay on track with your tasks.</p>
            </div>

            <Link to="/study" className="student-view-all">
              View All
            </Link>
          </div>

          <div className="student-tasks">
            {loading ? (
              <p>Loading tasks...</p>
            ) : error ? (
              <p>{error}</p>
            ) : todayTasks.length === 0 ? (
              <p>No study tasks planned for today.</p>
            ) : (
              todayTasks.map((task) => (
                <div className="student-task" key={task._id}>

                  {task.isCompleted ? (
                    <CheckCircle color="#34D399" size={21} />
                  ) : (
                    <Circle color="#06B6D4" size={21} />
                  )}

                  <div className="student-task-info">
                    <h3>{task.taskName}</h3>
                    <p>
                      {task.startTime} - {task.endTime}
                    </p>
                  </div>

                  <span
                    className={
                      task.isCompleted
                        ? "completed-status"
                        : "pending-status"
                    }
                  >
                    {task.isCompleted ? "Done" : "Pending"}
                  </span>

                </div>
              ))
            )}
          </div>

        </div>

      </div>

      <section className="student-section career-section">

        <div className="student-section-heading">
          <div>
            <h2>Career & Placement Preparation</h2>
            <p>Get ready for your professional journey.</p>
          </div>
        </div>

        <div className="career-tools-grid">
          {careerTools.map((tool, index) => (
            <Link
              to={tool.path}
              className="career-tool-card"
              key={index}
            >
              <div className="career-tool-icon">
                {tool.icon}
              </div>

              <div>
                <h3>{tool.title}</h3>
                <p>{tool.description}</p>
              </div>

              <ArrowUpRight size={18} />
            </Link>
          ))}
        </div>

      </section>

      <div className="student-motivation">
        <div>
          <h2>Keep Learning, Keep Growing! 🚀</h2>
          <p>
            Every small step takes you closer to your dream career.
          </p>
        </div>

        <Target size={45} />
      </div>

    </div>
  );
}

export default Dashboard;
