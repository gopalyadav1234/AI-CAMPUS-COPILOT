
import { useEffect, useState } from "react";

import {
  Plus,
  Trash2,
  CheckCircle,
  CalendarDays,
  Clock,
  BookOpen,
  Sparkles,
  Edit,
  Play,
  Pause,
  Square
} from "lucide-react";

import {
  getStudyTasks,
  addStudyTask,
  updateStudyTask,
  deleteStudyTask
} from "../Services/StudyPlannerService.js";

import {
  getActiveStudySession,
  startStudySession,
  pauseStudySession,
  resumeStudySession,
  stopStudySession
} from "../Services/StudySessionService.js";

function StudyPlanner() {
  const [tasks, setTasks] = useState([]);

  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeSession, setActiveSession] = useState(null);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [timerLoading, setTimerLoading] = useState(false);

  const getTodayDate = () => {
    const date = new Date();

    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");
  };

  const fetchTasks = async () => {
    try {
      const data = await getStudyTasks();

      const taskList = Array.isArray(data)
        ? data
        : data.studyPlans || data.plans || data.tasks || data.data || [];

      const todayKey = getTodayDate();

      const todayTasks = taskList.filter(
        (task) => String(task.studyDate).slice(0, 10) === todayKey
      );

      setTasks(todayTasks);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveSession = async () => {
    try {
      const data = await getActiveStudySession();
      setActiveSession(data.data || null);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchActiveSession();
  }, []);

  useEffect(() => {
    if (!activeSession || activeSession.status !== "running") {
      return;
    }

    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [activeSession]);

  const getElapsedSeconds = (session) => {
    if (!session) return 0;

    const startedAt = new Date(session.startedAt).getTime();

    const endTime = session.status === "paused"
      ? new Date(session.pauseStartedAt).getTime()
      : currentTime;

    const totalTime = endTime - startedAt - (session.totalPausedMs || 0);

    return Math.max(0, Math.floor(totalTime / 1000));
  };

  const formatTimer = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return [
      String(hours).padStart(2, "0"),
      String(minutes).padStart(2, "0"),
      String(secs).padStart(2, "0")
    ].join(":");
  };

  const totalMinutes = tasks.reduce((total, task) => {
    const start = task.startTime.split(":");
    const end = task.endTime.split(":");

    const startMinutes = Number(start[0]) * 60 + Number(start[1]);
    const endMinutes = Number(end[0]) * 60 + Number(end[1]);

    return total + Math.max(0, endMinutes - startMinutes);
  }, 0);

  const completedMinutes = tasks.reduce((total, task) => {
    if (!task.isCompleted) return total;

    const start = task.startTime.split(":");
    const end = task.endTime.split(":");

    return total +
      (Number(end[0]) * 60 + Number(end[1])) -
      (Number(start[0]) * 60 + Number(start[1]));
  }, 0);

  const remainingMinutes = totalMinutes - completedMinutes;

  const formatHours = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    return `${hours}h ${mins}m`;
  };

  const progress = totalMinutes === 0
    ? 0
    : Math.round((completedMinutes / totalMinutes) * 100);

  const addTask = async (e) => {
    e.preventDefault();

    if (!subject || !topic || !startTime || !endTime) {
      alert("Please fill all fields");
      return;
    }

    if (endTime <= startTime) {
      alert("End time must be after start time");
      return;
    }

    const taskData = {
      taskName: topic,
      taskDetail: "",
      subject,
      studyDate: getTodayDate(),
      startTime,
      endTime
    };

    try {
      if (editId) {
        await updateStudyTask(editId, taskData);
        alert("Task updated successfully");
      } else {
        await addStudyTask(taskData);
        alert("Task added successfully");
      }

      resetForm();
      await fetchTasks();
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleTask = async (task) => {
    try {
      await updateStudyTask(task._id, {
        isCompleted: !task.isCompleted
      });

      await fetchTasks();
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteTask = async (id) => {
    if (activeSession?.studyPlan?._id === id) {
      alert("Please stop the active timer before deleting this task");
      return;
    }

    try {
      await deleteStudyTask(id);

      if (editId === id) {
        resetForm();
      }

      await fetchTasks();
    } catch (err) {
      alert(err.message);
    }
  };

  const editTask = (task) => {
    if (activeSession?.studyPlan?._id === task._id) {
      alert("Please stop the active timer before editing this task");
      return;
    }

    setEditId(task._id);
    setSubject(task.subject);
    setTopic(task.taskName);
    setStartTime(task.startTime);
    setEndTime(task.endTime);
  };

  const resetForm = () => {
    setEditId(null);
    setSubject("");
    setTopic("");
    setStartTime("");
    setEndTime("");
  };

  const handleStart = async (taskId) => {
    if (activeSession) {
      alert("Please finish your active timer first");
      return;
    }

    try {
      setTimerLoading(true);

      const response = await startStudySession(taskId);

      setActiveSession(response.data);
      setCurrentTime(Date.now());
    } catch (err) {
      alert(err.message);
      await fetchActiveSession();
    } finally {
      setTimerLoading(false);
    }
  };

  const handlePause = async () => {
    try {
      setTimerLoading(true);

      const response = await pauseStudySession(activeSession._id);

      setActiveSession(response.data);
      setCurrentTime(Date.now());
    } catch (err) {
      alert(err.message);
    } finally {
      setTimerLoading(false);
    }
  };

  const handleResume = async () => {
    try {
      setTimerLoading(true);

      const response = await resumeStudySession(activeSession._id);

      setActiveSession(response.data);
      setCurrentTime(Date.now());
    } catch (err) {
      alert(err.message);
    } finally {
      setTimerLoading(false);
    }
  };

  const handleStop = async () => {
    if (!window.confirm("Are you sure you want to stop this study timer?")) {
      return;
    }

    try {
      setTimerLoading(true);

      const response = await stopStudySession(activeSession._id);

      alert(
        `Study session saved! Actual study time: ${formatTimer(
          response.data.durationSeconds
        )}`
      );

      setActiveSession(null);
      setCurrentTime(Date.now());

      await fetchTasks();
    } catch (err) {
      alert(err.message);
    } finally {
      setTimerLoading(false);
    }
  };

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <div className="study-page">

      <div className="study-header">
        <div>
          <h1>Study Planner 📚</h1>
          <p>Plan your day, manage your time and achieve your goals.</p>
        </div>

        <div className="today-date">
          <CalendarDays size={18} />
          {today}
        </div>
      </div>

      <div className="study-overview">

        <div className="overview-card">
          <div className="overview-icon purple">
            <Clock />
          </div>
          <p>Total Study Time</p>
          <h2>{formatHours(totalMinutes)}</h2>
        </div>

        <div className="overview-card">
          <div className="overview-icon green">
            <CheckCircle />
          </div>
          <p>Completed</p>
          <h2>{formatHours(completedMinutes)}</h2>
        </div>

        <div className="overview-card">
          <div className="overview-icon cyan">
            <BookOpen />
          </div>
          <p>Remaining</p>
          <h2>{formatHours(remainingMinutes)}</h2>
        </div>

        <div className="overview-card">
          <div className="overview-icon pink">
            <CalendarDays />
          </div>
          <p>Total Tasks</p>
          <h2>{tasks.length}</h2>
        </div>

      </div>

      <div className="study-progress">

        <div className="progress-heading">
          <div>
            <h2>Today's Progress</h2>
            <p>Keep going! You are doing great.</p>
          </div>

          <h2>{progress}%</h2>
        </div>

        <div className="progress-bar">
          <div style={{ width: `${progress}%` }}></div>
        </div>

        <p className="progress-info">
          {tasks.filter((task) => task.isCompleted).length} of {tasks.length} tasks completed
        </p>

      </div>

      <div className="ai-planner">

        <div className="ai-content">
          <Sparkles size={30} />

          <div>
            <h2>AI Study Planner</h2>
            <p>Generate a smart study timetable according to your subjects and available time.</p>
          </div>
        </div>

        <button
          onClick={() => alert("AI Planner will be connected later!")}
        >
          <Sparkles size={17} />
          Generate AI Plan
        </button>

      </div>

      <div className="study-form">

        <h2>{editId ? "Edit Study Task" : "Add Study Task"}</h2>

        <form onSubmit={addTask}>

          <div className="form-grid">

            <div>
              <label>Subject</label>
              <input
                type="text"
                placeholder="e.g. DSA"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div>
              <label>Study Topic</label>
              <input
                type="text"
                placeholder="e.g. Arrays"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>

            <div>
              <label>Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>

            <div>
              <label>End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>

          </div>

          <div className="form-buttons">

            <button type="submit">
              <Plus size={18} />
              {editId ? "Update Task" : "Add Task"}
            </button>

            {editId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

      </div>

      <div className="timetable">

        <h2>Today's Study Schedule</h2>

        {loading ? (
          <p className="empty-task">Loading study tasks...</p>
        ) : error ? (
          <p className="empty-task">{error}</p>
        ) : tasks.length === 0 ? (
          <p className="empty-task">No study tasks added yet.</p>
        ) : (

          tasks
            .slice()
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
            .map((task) => {
              const isActiveTask =
                activeSession?.studyPlan?._id === task._id;

              return (
                <div className="timetable-card" key={task._id}>

                  <div className="task-time">
                    <Clock size={17} />
                    <span>{task.startTime} - {task.endTime}</span>
                  </div>

                  <div className="task-details">
                    <h3>{task.subject}</h3>
                    <p>{task.taskName}</p>

                    <span className={task.isCompleted ? "completed-label" : "pending-label"}>
                      {task.isCompleted ? "Completed" : "Pending"}
                    </span>

                    {isActiveTask && (
                      <p className="timer-display">
                        {activeSession.status === "paused" ? "Paused: " : "Study Time: "}
                        {formatTimer(getElapsedSeconds(activeSession))}
                      </p>
                    )}
                  </div>

                  <div className="task-actions">

                    {isActiveTask ? (
                      <>
                        {activeSession.status === "running" ? (
                          <button
                            title="Pause timer"
                            disabled={timerLoading}
                            onClick={handlePause}
                          >
                            <Pause size={17} />
                          </button>
                        ) : (
                          <button
                            title="Resume timer"
                            disabled={timerLoading}
                            onClick={handleResume}
                          >
                            <Play size={17} />
                          </button>
                        )}

                        <button
                          title="Stop timer"
                          disabled={timerLoading}
                          onClick={handleStop}
                        >
                          <Square size={17} />
                        </button>
                      </>
                    ) : (
                      <button
                        title="Start timer"
                        disabled={timerLoading || !!activeSession}
                        onClick={() => handleStart(task._id)}
                      >
                        <Play size={17} />
                      </button>
                    )}

                    <button
                      title="Edit task"
                      disabled={!!activeSession}
                      onClick={() => editTask(task)}
                    >
                      <Edit size={17} />
                    </button>

                    <button
                      title="Complete task"
                      onClick={() => toggleTask(task)}
                    >
                      <CheckCircle size={17} />
                    </button>

                    <button
                      title="Delete task"
                      disabled={!!activeSession}
                      onClick={() => deleteTask(task._id)}
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </div>
              );
            })
        )}

      </div>

    </div>
  );
}

export default StudyPlanner;
