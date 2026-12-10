
import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";

import {
  TrendingUp,
  Clock,
  Trophy,
  BookOpen,
  Target
} from "lucide-react";

import {
  getAnalyticsDashboard,
  getWeeklyAnalytics,
  getAnalyticsTasks,
  getQuizAnalytics
} from "../Services/AnalyticsService";

function Analytics() {
  const [dashboard, setDashboard] = useState({});
  const [weeklyData, setWeeklyData] = useState([]);
  const [subjectData, setSubjectData] = useState([]);
  const [quizData, setQuizData] = useState([]);
  const [averageScore, setAverageScore] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const COLORS = ["#7c3aed", "#06b6d4", "#e879f9", "#34d399"];

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [
          dashboardData,
          analyticsData,
          tasksResponse,
          quizAnalyticsData
        ] = await Promise.all([
          getAnalyticsDashboard(),
          getWeeklyAnalytics(),
          getAnalyticsTasks(),
          getQuizAnalytics()
        ]);

        setDashboard({
          ...(dashboardData.overview || {}),
          totalStudyHours: analyticsData.totalHours || 0
        });

        const graph = analyticsData.graphData || [];

        setWeeklyData(
          graph.map((item) => ({
            day: new Date(`${item.date}T12:00:00`).toLocaleDateString(
              "en-US",
              { weekday: "short" }
            ),
            hours: item.hours
          }))
        );

        const tasks = Array.isArray(tasksResponse)
          ? tasksResponse
          : tasksResponse.studyPlans ||
            tasksResponse.plans ||
            tasksResponse.tasks ||
            tasksResponse.data ||
            [];

        const subjectMap = {};

        tasks.forEach((task) => {
          const subject = task.subject || "Other";

          if (!subjectMap[subject]) {
            subjectMap[subject] = {
              name: subject,
              total: 0,
              completed: 0
            };
          }

          subjectMap[subject].total += 1;

          if (task.isCompleted || task.completed) {
            subjectMap[subject].completed += 1;
          }
        });

        setSubjectData(
          Object.values(subjectMap).map((item) => ({
            name: item.name,
            value: item.total,
            progress: item.total > 0
              ? Math.round((item.completed / item.total) * 100)
              : 0
          }))
        );

        setAverageScore(quizAnalyticsData.averageScore || 0);
        setTotalAttempts(quizAnalyticsData.totalAttempts || 0);

        setQuizData(
          (quizAnalyticsData.graphData || []).map((item, index) => ({
            quiz: `${item.quiz} ${index + 1}`,
            score: item.score
          }))
        );

        setError("");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const totalHours = dashboard.totalStudyHours || 0;
  const totalTasks = dashboard.totalTasks || 0;
  const completedTasks = dashboard.completedTasks || 0;

  const learningProgress = totalTasks === 0
    ? 0
    : Math.round((completedTasks / totalTasks) * 100);

  const stats = [
    {
      title: "Total Study Hours",
      value: `${totalHours} hrs`,
      subtitle: "Total completed study",
      icon: <Clock size={23} />,
      color: "purple"
    },
    {
      title: "Average Quiz Score",
      value: `${averageScore}%`,
      subtitle: `Based on ${totalAttempts} quiz attempts`,
      icon: <Trophy size={23} />,
      color: "cyan"
    },
    {
      title: "Completed Tasks",
      value: completedTasks,
      subtitle: `Out of ${totalTasks} tasks`,
      icon: <BookOpen size={23} />,
      color: "pink"
    },
    {
      title: "Learning Progress",
      value: `${learningProgress}%`,
      subtitle: "Task completion progress",
      icon: <Target size={23} />,
      color: "green"
    }
  ];

  const getSubjectColor = (index) => {
    return COLORS[index % COLORS.length];
  };

  return (
    <div className="analytics-page">

      <div className="analytics-header">
        <div>
          <h1>Analytics Dashboard 📊</h1>
          <p>Track your learning performance and overall progress.</p>
        </div>
      </div>

      <div className="analytics-stats">

        {stats.map((item, index) => (
          <div className="analytics-card" key={index}>

            <div className={`analytics-icon ${item.color}`}>
              {item.icon}
            </div>

            <p>{item.title}</p>

            <h2>{loading ? "..." : item.value}</h2>

            <span>{item.subtitle}</span>

          </div>
        ))}

      </div>

      {error && (
        <p className="empty-task">
          {error}
        </p>
      )}

      <div className="analytics-chart-grid">

        <div className="analytics-box">

          <div className="analytics-box-heading">
            <div>
              <h2>Weekly Study Activity</h2>
              <p>Your daily study hours</p>
            </div>

            <TrendingUp size={23} />
          </div>

          {loading ? (
            <p>Loading study activity...</p>
          ) : weeklyData.length === 0 ? (
            <p>No study activity available yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={weeklyData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#293449"
                />

                <XAxis dataKey="day" stroke="#9ca3af" />

                <YAxis stroke="#9ca3af" />

                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                />

                <Bar
                  dataKey="hours"
                  fill="#7c3aed"
                  radius={[6, 6, 0, 0]}
                />

              </BarChart>
            </ResponsiveContainer>
          )}

        </div>

        <div className="analytics-box">

          <div className="analytics-box-heading">
            <div>
              <h2>Quiz Performance</h2>
              <p>Your recent quiz scores</p>
            </div>

            <Trophy size={23} />
          </div>

          {loading ? (
            <p>Loading quiz performance...</p>
          ) : quizData.length === 0 ? (
            <p>No quiz attempts available yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={quizData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#293449"
                />

                <XAxis dataKey="quiz" stroke="#9ca3af" />

                <YAxis domain={[0, 100]} stroke="#9ca3af" />

                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  dot={{ r: 5, fill: "#06b6d4" }}
                  activeDot={{ r: 7 }}
                />

              </LineChart>
            </ResponsiveContainer>
          )}

        </div>

      </div>

      <div className="analytics-bottom-grid">

        <div className="analytics-box">

          <div className="analytics-box-heading">
            <div>
              <h2>Subject-wise Progress</h2>
              <p>Study tasks distribution by subject</p>
            </div>
          </div>

          <div className="subject-chart">

            {loading ? (
              <p>Loading subjects...</p>
            ) : subjectData.length === 0 ? (
              <p>No subject data available yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>

                  <Pie
                    data={subjectData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    innerRadius={55}
                    paddingAngle={4}
                  >

                    {subjectData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={getSubjectColor(index)}
                      />
                    ))}

                  </Pie>

                  <Tooltip
                    contentStyle={{
                      background: "#111827",
                      border: "1px solid #374151",
                      borderRadius: "8px",
                      color: "#ffffff"
                    }}
                  />

                </PieChart>
              </ResponsiveContainer>
            )}

          </div>

          <div className="subject-legend">

            {subjectData.map((item, index) => (
              <div className="legend-item" key={item.name}>

                <span
                  className="legend-dot"
                  style={{ background: getSubjectColor(index) }}
                />

                <span>{item.name}</span>

                <strong>{item.value} tasks</strong>

              </div>
            ))}

          </div>

        </div>

        <div className="analytics-box">

          <div className="analytics-box-heading">
            <div>
              <h2>Learning Summary</h2>
              <p>Your subject-wise task progress</p>
            </div>
          </div>

          {loading ? (
            <p>Loading progress...</p>
          ) : subjectData.length === 0 ? (
            <p>No learning progress available yet.</p>
          ) : (
            subjectData.map((item) => (
              <div className="summary-item" key={item.name}>

                <div>
                  <span>{item.name} Progress</span>
                  <strong>{item.progress}%</strong>
                </div>

                <div className="summary-progress">
                  <div style={{ width: `${item.progress}%` }} />
                </div>

              </div>
            ))
          )}

          <div className="analytics-message">
            <Trophy size={25} />

            <div>
              <h3>Great Progress!</h3>
              <p>Keep completing your study tasks and achieve your goals.</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Analytics;
