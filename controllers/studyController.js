
import StudyPlan from "../models/StudyPlan.js";

// New study plan add karna
export const addStudyPlan = async (req, res) => {
  try {
    const {
      taskName,
      taskDetail,
      subject,
      studyDate,
      startTime,
      endTime
    } = req.body;

    // Required fields check karna
    if (!taskName || !subject || !studyDate || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields"
      });
    }

    // Logged-in user ke liye study plan save karna
    const studyPlan = await StudyPlan.create({
      user: req.user.userId,
      taskName,
      taskDetail,
      subject,
      studyDate,
      startTime,
      endTime
    });

    res.status(201).json({
      success: true,
      message: "Study plan added successfully",
      data: studyPlan
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Logged-in user ke study plans fetch karna
export const getStudyPlans = async (req, res) => {
  try {
    const studyPlans = await StudyPlan.find({
      user: req.user.userId
    }).sort({ studyDate: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      data: studyPlans
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Existing study plan update karna
export const updateStudyPlan = async (req, res) => {
  try {
    const studyPlan = await StudyPlan.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.userId
      },
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    // Plan nahi mila toh error bhejna
    if (!studyPlan) {
      return res.status(404).json({
        success: false,
        message: "Study plan not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Study plan updated successfully",
      data: studyPlan
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Study plan delete karna
export const deleteStudyPlan = async (req, res) => {
  try {
    const studyPlan = await StudyPlan.findOneAndDelete({
      _id: req.params.id,
      user: req.user.userId
    });

    // Plan nahi mila toh error bhejna
    if (!studyPlan) {
      return res.status(404).json({
        success: false,
        message: "Study plan not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Study plan deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
