
import { useState } from "react";
import {
  Briefcase,
  Code,
  Brain,
  Users,
  BookOpen,
  ExternalLink,
  CheckCircle,
  Target,
  Building2
} from "lucide-react";

function Placement() {

  // Selected category ko store karne ke liye
  const [activeTab, setActiveTab] = useState("All");

  // Placement preparation resources
  const placementData = [
    {
      id: 1,
      title: "DSA Preparation",
      description: "Practice important coding questions and improve problem-solving skills.",
      category: "DSA",
      level: "Beginner to Advanced",
      icon: Code,
      link: "https://leetcode.com/"
    },
    {
      id: 2,
      title: "Technical Interview",
      description: "Prepare important technical interview questions for developers.",
      category: "Interview",
      level: "All Levels",
      icon: Brain,
      link: "https://www.geeksforgeeks.org/interview-preparation/"
    },
    {
      id: 3,
      title: "Aptitude Preparation",
      description: "Improve logical reasoning, quantitative aptitude and verbal ability.",
      category: "Aptitude",
      level: "Beginner",
      icon: Target,
      link: "https://www.indiabix.com/"
    },
    {
      id: 4,
      title: "HR Interview Questions",
      description: "Prepare common HR questions and learn how to answer confidently.",
      category: "HR",
      level: "All Levels",
      icon: Users,
      link: "https://www.geeksforgeeks.org/hr-interview-questions/"
    },
    {
      id: 5,
      title: "JavaScript Interview",
      description: "Learn frequently asked JavaScript interview questions.",
      category: "Interview",
      level: "Intermediate",
      icon: BookOpen,
      link: "https://www.interviewbit.com/javascript-interview-questions/"
    },
    {
      id: 6,
      title: "Company Preparation",
      description: "Explore company interview experiences and preparation resources.",
      category: "Company",
      level: "All Levels",
      icon: Building2,
      link: "https://www.geeksforgeeks.org/company-interview-corner/"
    }
  ];

  // Roadmap ke steps
  const roadmap = [
    "Learn Programming Basics",
    "Practice Data Structures",
    "Learn Algorithms",
    "Practice Aptitude",
    "Prepare Technical Interview",
    "Prepare HR Interview"
  ];

  // Category ke according cards filter karna
  const filteredData = placementData.filter((item) => {
    return activeTab === "All" || item.category === activeTab;
  });

  return (
    <div className="placement-page">

      {/* Page heading */}
      <div className="placement-header">
        <div>
          <h1>Placement Preparation 🎯</h1>
          <p>Prepare yourself for your dream company and job.</p>
        </div>
      </div>

      {/* Top banner */}
      <div className="placement-banner">
        <div>
          <h2>Get Ready for Your Dream Job!</h2>
          <p>
            Improve your coding, aptitude and interview skills.
            Start your placement journey today.
          </p>
        </div>

        <Briefcase size={55} />
      </div>

      {/* Preparation overview cards */}
      <div className="placement-stats">

        <div className="placement-stat-card">
          <Code size={25} />
          <h3>DSA</h3>
          <p>Coding Practice</p>
        </div>

        <div className="placement-stat-card">
          <Brain size={25} />
          <h3>Technical</h3>
          <p>Interview Preparation</p>
        </div>

        <div className="placement-stat-card">
          <Target size={25} />
          <h3>Aptitude</h3>
          <p>Logical Thinking</p>
        </div>

        <div className="placement-stat-card">
          <Users size={25} />
          <h3>HR Round</h3>
          <p>Communication Skills</p>
        </div>

      </div>

      {/* Placement roadmap */}
      <div className="placement-roadmap">

        <div className="placement-section-title">
          <h2>Your Placement Roadmap</h2>
          <span>6 Steps</span>
        </div>

        <div className="roadmap-list">

          {roadmap.map((step, index) => (
            <div className="roadmap-item" key={index}>

              <div className="roadmap-number">
                {index + 1}
              </div>

              <div className="roadmap-text">
                <h3>{step}</h3>
                <p>Complete this step to move forward.</p>
              </div>

              <CheckCircle size={21} />
            </div>
          ))}

        </div>
      </div>

      {/* Learning resources section */}
      <div className="placement-resources">

        <div className="placement-section-title">
          <h2>Preparation Resources</h2>
          <span>{filteredData.length} Resources</span>
        </div>

        {/* Category filter buttons */}
        <div className="placement-tabs">

          {["All", "DSA", "Interview", "Aptitude", "HR", "Company"].map((tab) => (
            <button
              key={tab}
              className={activeTab === tab ? "active-placement-tab" : ""}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}

        </div>

        {/* Resource cards */}
        <div className="placement-grid">

          {filteredData.map((item) => {

            const Icon = item.icon;

            return (
              <div className="placement-card" key={item.id}>

                <div className="placement-card-icon">
                  <Icon size={27} />
                </div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                <span className="placement-level">
                  {item.level}
                </span>

                <a
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  className="placement-link"
                >
                  Start Preparation
                  <ExternalLink size={16} />
                </a>

              </div>
            );
          })}

        </div>

      </div>

    </div>
  );
}

export default Placement;
