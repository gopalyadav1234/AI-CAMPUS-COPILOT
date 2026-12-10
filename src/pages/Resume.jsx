
import { useEffect, useState } from "react";
import {
  FileText,
  User,
  GraduationCap,
  Briefcase,
  Download,
  Save
} from "lucide-react";

import {
  getResume,
  createResume,
  updateResume
} from "../Services/ResumeService.js";

function Resume() {

  // Resume form ka data
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    role: "",
    summary: "",
    education: "",
    skills: "",
    experience: "",
    projects: ""
  });

  // Resume save hua hai ya nahi
  const [resumeExists, setResumeExists] = useState(false);

  // Loading aur message ke liye states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Page open hone par saved resume load karna
  useEffect(() => {
    const loadResume = async () => {
      try {
        const response = await getResume();

        if (response.data) {
          const resume = response.data;

          // Database ka data form mein set karna
          setFormData({
            name: resume.fullName || "",
            email: resume.email || "",
            phone: resume.phone || "",
            address: resume.address || "",
            role: resume.role || "",
            summary: resume.summary || "",
            education: resume.education || "",
            skills: resume.skills?.join(", ") || "",
            experience: resume.experience || "",
            projects: resume.projects || ""
          });

          setResumeExists(true);
        }
      } catch (error) {
        setMessage(error.message);
      }

      setLoading(false);
    };

    loadResume();
  }, []);

  // Input ki value update karna
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Resume save ya update karna
  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage("");

      // Skills ko array mein convert karna
      const resumeData = {
        ...formData,
        skills: formData.skills
          .split(",")
          .map(skill => skill.trim())
          .filter(Boolean)
      };

      // Resume pehle se hai toh update karna
      if (resumeExists) {
        await updateResume(resumeData);
        setMessage("Resume updated successfully!");
      } else {
        await createResume(resumeData);
        setResumeExists(true);
        setMessage("Resume saved successfully!");
      }

    } catch (error) {
      setMessage(error.message);
    }

    setSaving(false);
  };

  // Resume download ke liye print dialog open karna
  const handleDownload = () => {
    window.print();
  };

  // Data load hone tak message dikhana
  if (loading) {
    return <div className="resume-page">Loading Resume...</div>;
  }

  return (
    <div className="resume-page">

      {/* Page heading */}
      <div className="resume-header">
        <div>
          <h1>Resume Builder</h1>
          <p>Create a professional resume for your dream job.</p>
        </div>

        <button className="download-btn" onClick={handleDownload}>
          <Download size={18} />
          Download Resume
        </button>
      </div>

      {/* Success ya error message */}
      {message && <p>{message}</p>}

      <div className="resume-layout">

        {/* Left side: Resume form */}
        <div className="resume-form">

          <h2>
            <User size={20} />
            Personal Information
          </h2>

          <div className="resume-field">
            <label>Full Name</label>
            <input
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="resume-field">
            <label>Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="resume-field">
            <label>Phone Number</label>
            <input
              name="phone"
              placeholder="Enter phone number"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="resume-field">
            <label>Address</label>
            <input
              name="address"
              placeholder="Enter your address"
              value={formData.address}
              onChange={handleChange}
            />
          </div>

          <div className="resume-field">
            <label>Professional Title</label>
            <input
              name="role"
              placeholder="e.g. Frontend Developer"
              value={formData.role}
              onChange={handleChange}
            />
          </div>

          <div className="resume-field">
            <label>Professional Summary</label>
            <textarea
              name="summary"
              placeholder="Write a short introduction about yourself..."
              value={formData.summary}
              onChange={handleChange}
              rows="4"
            />
          </div>

          <h2>
            <GraduationCap size={20} />
            Education
          </h2>

          <div className="resume-field">
            <label>Education Details</label>
            <textarea
              name="education"
              placeholder="Degree, College, University, Passing Year"
              value={formData.education}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <h2>
            <Briefcase size={20} />
            Experience
          </h2>

          <div className="resume-field">
            <label>Work Experience</label>
            <textarea
              name="experience"
              placeholder="Company name, Job role and experience..."
              value={formData.experience}
              onChange={handleChange}
              rows="4"
            />
          </div>

          <h2>
            <FileText size={20} />
            Skills & Projects
          </h2>

          <div className="resume-field">
            <label>Skills</label>
            <textarea
              name="skills"
              placeholder="React, JavaScript, HTML, CSS, Python..."
              value={formData.skills}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="resume-field">
            <label>Projects</label>
            <textarea
              name="projects"
              placeholder="Write your project name and description..."
              value={formData.projects}
              onChange={handleChange}
              rows="4"
            />
          </div>

          {/* Save aur update button */}
          <button
            className="download-btn"
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={18} />
            {saving
              ? "Saving..."
              : resumeExists
                ? "Update Resume"
                : "Save Resume"}
          </button>

        </div>

        {/* Right side: Live resume preview */}
        <div className="resume-preview">

          <div className="preview-heading">
            <FileText size={20} />
            <h2>Live Resume Preview</h2>
          </div>

          <div className="resume-paper">

            <h1>{formData.name || "Your Name"}</h1>

            <h3>{formData.role || "Professional Title"}</h3>

            <p>
              {formData.email || "Email Address"} |
              {" "}{formData.phone || "Phone Number"}
            </p>

            <p>{formData.address || "Your Address"}</p>

            <hr />

            <h2>Professional Summary</h2>
            <p>{formData.summary || "Your professional summary will appear here."}</p>

            <h2>Education</h2>
            <p>{formData.education || "Your education details will appear here."}</p>

            <h2>Work Experience</h2>
            <p>{formData.experience || "Your experience will appear here."}</p>

            <h2>Skills</h2>
            <p>{formData.skills || "Your skills will appear here."}</p>

            <h2>Projects</h2>
            <p>{formData.projects || "Your projects will appear here."}</p>

          </div>

        </div>

      </div>
    </div>
  );
}

export default Resume;
