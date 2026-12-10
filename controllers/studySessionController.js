
import StudySession from "../models/StudySession.js";
import StudyPlan from "../models/StudyPlan.js";

export const startTimer = async (req, res) => {
  try {
    const { studyPlanId } = req.body;

    const studyPlan = await StudyPlan.findOne({
      _id: studyPlanId,
      user: req.user.userId
    });

    if (!studyPlan) {
      return res.status(404).json({
        success: false,
        message: "Study plan not found"
      });
    }

    const activeSession = await StudySession.findOne({
      user: req.user.userId,
      status: { $in: ["running", "paused"] }
    });

    if (activeSession) {
      return res.status(400).json({
        success: false,
        message: "Please finish your active timer first"
      });
    }

    const session = await StudySession.create({
      user: req.user.userId,
      studyPlan: studyPlanId,
      startedAt: new Date(),
      status: "running"
    });

    res.status(201).json({
      success: true,
      message: "Timer started successfully",
      data: session
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getActiveSession = async (req, res) => {
  try {
    const session = await StudySession.findOne({
      user: req.user.userId,
      status: { $in: ["running", "paused"] }
    }).populate("studyPlan");

    res.status(200).json({
      success: true,
      data: session
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const pauseTimer = async (req, res) => {
  try {
    const session = await StudySession.findOne({
      _id: req.params.id,
      user: req.user.userId,
      status: "running"
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Running session not found"
      });
    }

    session.pauseStartedAt = new Date();
    session.status = "paused";

    await session.save();

    res.status(200).json({
      success: true,
      message: "Timer paused successfully",
      data: session
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const resumeTimer = async (req, res) => {
  try {
    const session = await StudySession.findOne({
      _id: req.params.id,
      user: req.user.userId,
      status: "paused"
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Paused session not found"
      });
    }

    const pausedTime = Date.now() - session.pauseStartedAt.getTime();

    session.totalPausedMs += pausedTime;
    session.pauseStartedAt = null;
    session.status = "running";

    await session.save();

    res.status(200).json({
      success: true,
      message: "Timer resumed successfully",
      data: session
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const stopTimer = async (req, res) => {
  try {
    const session = await StudySession.findOne({
      _id: req.params.id,
      user: req.user.userId,
      status: { $in: ["running", "paused"] }
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Active session not found"
      });
    }

    const endedAt = new Date();

    let totalPausedMs = session.totalPausedMs;

    if (session.status === "paused" && session.pauseStartedAt) {
      totalPausedMs += endedAt.getTime() - session.pauseStartedAt.getTime();
    }

    const totalTime = endedAt.getTime() - session.startedAt.getTime();

    session.endedAt = endedAt;
    session.totalPausedMs = totalPausedMs;
    session.durationSeconds = Math.max(
      0,
      Math.floor((totalTime - totalPausedMs) / 1000)
    );

    session.pauseStartedAt = null;
    session.status = "completed";

    await session.save();

    res.status(200).json({
      success: true,
      message: "Study session saved successfully",
      data: session
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
