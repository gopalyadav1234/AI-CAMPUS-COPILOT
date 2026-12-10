
import Resume from "../models/Resume.js";

// Frontend data ko database format mein convert karna
const prepareResumeData = (body) => {
  return {
    fullName: body.name || body.fullName,
    email: body.email,
    phone: body.phone || "",
    address: body.address || "",
    role: body.role || "",
    summary: body.summary || "",
    education: body.education || "",

    // Skills ko array mein convert karna
    skills: Array.isArray(body.skills)
      ? body.skills
      : (body.skills || "").split(",").map(skill => skill.trim()).filter(Boolean),

    experience: body.experience || "",
    projects: body.projects || "",

    // Additional fields ko array mein rakhna
    courses: body.courses || [],
    languages: body.languages || [],
    hobbies: body.hobbies || []
  };
};

// New resume create karna
export const createResume = async (req, res) => {
  try {
    // Check karna ki user ka resume pehle se hai ya nahi
    const existingResume = await Resume.findOne({
      user: req.user.userId
    });

    if (existingResume) {
      return res.status(409).json({
        success: false,
        message: "Resume already exists. Please update it."
      });
    }

    // Resume data prepare karna
    const resumeData = prepareResumeData(req.body);

    // Required fields check karna
    if (!resumeData.fullName || !resumeData.email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required"
      });
    }

    // Database mein resume save karna
    const resume = await Resume.create({
      ...resumeData,
      user: req.user.userId
    });

    res.status(201).json({
      success: true,
      message: "Resume created successfully",
      data: resume
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Logged-in user ka resume fetch karna
export const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      user: req.user.userId
    });

    res.status(200).json({
      success: true,
      data: resume
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Existing resume update karna
export const updateResume = async (req, res) => {
  try {
    // Updated data prepare karna
    const resumeData = prepareResumeData(req.body);

    // Sirf logged-in user ka resume update hoga
    const resume = await Resume.findOneAndUpdate(
      { user: req.user.userId },
      { $set: resumeData },
      { new: true, runValidators: true }
    );

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Resume updated successfully",
      data: resume
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
