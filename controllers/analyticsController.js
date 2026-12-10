
import mongoose from "mongoose";
import StudySession from "../models/StudySession.js";
import QuizAttempt from "../models/QuizAttempt.js";

export const getStudyAnalytics = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.userId);

    const today = new Date();

    const startDate = new Date();
    startDate.setDate(today.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    const weeklyData = await StudySession.aggregate([
      {
        $match: {
          user: userId,
          status: "completed",
          endedAt: { $gte: startDate },
          durationSeconds: { $gt: 0 }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$endedAt",
              timezone: "Asia/Kolkata"
            }
          },
          totalSeconds: { $sum: "$durationSeconds" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const graphData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      const dateKey = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).format(date);

      const dayData = weeklyData.find(
        (item) => item._id === dateKey
      );

      graphData.push({
        date: dateKey,
        hours: Number(
          ((dayData?.totalSeconds || 0) / 3600).toFixed(2)
        )
      });
    }

    const totalHours = Number(
      graphData.reduce((sum, item) => sum + item.hours, 0).toFixed(2)
    );

    res.status(200).json({
      success: true,
      message: "Study analytics fetched successfully",
      totalHours,
      graphData
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getQuizAnalytics = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({
      user: req.user.userId
    }).sort({ createdAt: -1 });

    const totalAttempts = attempts.length;

    const averageScore = totalAttempts > 0
      ? Number(
          (
            attempts.reduce(
              (total, item) => total + (item.percentage || 0),
              0
            ) / totalAttempts
          ).toFixed(2)
        )
      : 0;

    const graphData = attempts.slice(0, 7).reverse().map((item) => ({
      quiz: item.subject || "Quiz",
      score: item.percentage || 0
    }));

    res.status(200).json({
      success: true,
      message: "Quiz analytics fetched successfully",
      averageScore,
      totalAttempts,
      graphData
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
