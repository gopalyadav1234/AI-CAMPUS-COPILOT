
import StudyPlan from "../models/StudyPlan.js";
import StudySession from "../models/StudySession.js";

// Dashboard data fetch karna
export const getDashboardData = async (req, res) => {
  try {

    // Total tasks count karna
    const totalTasks = await StudyPlan.countDocuments({
      user: req.user.userId
    });

    // Completed tasks count karna
    const completedTasks = await StudyPlan.countDocuments({
      user: req.user.userId,
      isCompleted: true
    });

    // Completed study sessions find karna
    const sessions = await StudySession.find({
      user: req.user.userId,
      status: "completed"
    });

    // Total study seconds calculate karna
    let totalSeconds = 0;

    sessions.forEach((session) => {
      totalSeconds += session.durationSeconds;
    });

    // Seconds ko hours mein convert karna
    const totalStudyHours = Number(
      (totalSeconds / 3600).toFixed(2)
    );

    // Dashboard response bhejna
    res.status(200).json({
      success: true,
      overview: {
        totalStudyHours,
        totalTasks,
        completedTasks
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
