
import { useState } from "react";
import {
  Bot,
  Briefcase,
  Play,
  Send,
  ArrowRight,
  CheckCircle,
  RotateCcw
} from "lucide-react";

import {
  startInterview as startInterviewAPI,
  submitInterviewAnswer
} from "../Services/InterviewService.js";

function Interviewer() {
  const [role, setRole] = useState("Frontend Developer");
  const [difficulty, setDifficulty] = useState("Easy");

  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [interviewId, setInterviewId] = useState("");

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answer, setAnswer] = useState("");
  const [answers, setAnswers] = useState([]);

  const [totalScore, setTotalScore] = useState(0);
  const [currentFeedback, setCurrentFeedback] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Backend se interview start karna
  const startInterview = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await startInterviewAPI(role, difficulty);

      const interview = data.interview;

      setInterviewId(interview._id);
      setQuestions(interview.questions);

      setStarted(true);
      setCompleted(false);
      setCurrentQuestion(0);
      setAnswers([]);
      setAnswer("");
      setTotalScore(0);
      setCurrentFeedback("");

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Answer backend par submit karna
  const submitAnswer = async () => {
    if (!answer.trim()) return;

    try {
      setLoading(true);
      setError("");

      const data = await submitInterviewAnswer(
        interviewId,
        currentQuestion,
        answer
      );

      const updatedAnswers = [
        ...answers,
        {
          question: questions[currentQuestion].question,
          answer: answer.trim(),
          score: data.score,
          feedback: data.feedback
        }
      ];

      setAnswers(updatedAnswers);
      setTotalScore(data.totalScore);
      setCurrentFeedback(data.feedback);
      setAnswer("");

      if (data.completed) {
        setCompleted(true);
      } else {
        setCurrentQuestion((previous) => previous + 1);
      }

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Naya interview start karne ke liye reset
  const restartInterview = () => {
    setStarted(false);
    setCompleted(false);
    setQuestions([]);
    setInterviewId("");
    setCurrentQuestion(0);
    setAnswers([]);
    setAnswer("");
    setTotalScore(0);
    setCurrentFeedback("");
    setError("");
  };

  return (
    <div className="interviewer-page">

      <div className="interviewer-header">
        <div>
          <h1>AI Interviewer 🤖</h1>
          <p>Practice interviews and improve your confidence.</p>
        </div>
      </div>

      {!started ? (

        <div className="interview-setup">

          <div className="interview-banner">
            <Bot size={55} />

            <div>
              <h2>Practice Your Dream Interview</h2>
              <p>
                Prepare for real interviews with a mock interview experience.
              </p>
            </div>
          </div>

          <div className="interview-form">

            <h2>Configure Your Interview</h2>

            <div className="interview-field">
              <label>Select Job Role</label>

              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option>Frontend Developer</option>
                <option>Backend Developer</option>
                <option>Full Stack Developer</option>
                <option>Python Developer</option>
                <option>Java Developer</option>
                <option>Data Analyst</option>
              </select>
            </div>

            <div className="interview-field">
              <label>Difficulty Level</label>

              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>

            <div className="interview-info">
              <div>
                <Briefcase size={20} />
                <span>{role}</span>
              </div>

              <div>
                <CheckCircle size={20} />
                <span>{difficulty} Level</span>
              </div>

              <div>
                <Bot size={20} />
                <span>5 Questions</span>
              </div>
            </div>

            {error && <p className="error-message">{error}</p>}

            <button
              className="start-interview-btn"
              onClick={startInterview}
              disabled={loading}
            >
              <Play size={18} />
              {loading ? "Starting Interview..." : "Start Interview"}
            </button>

          </div>
        </div>

      ) : completed ? (

        <div className="interview-result">

          <CheckCircle size={55} />

          <h2>Interview Completed!</h2>

          <p>Great job! You have completed your mock interview.</p>

          <div className="result-details">
            <div>
              <span>Job Role</span>
              <strong>{role}</strong>
            </div>

            <div>
              <span>Difficulty</span>
              <strong>{difficulty}</strong>
            </div>

            <div>
              <span>Questions Answered</span>
              <strong>{answers.length}/5</strong>
            </div>

            <div>
              <span>Total Score</span>
              <strong>{totalScore}/50</strong>
            </div>
          </div>

          <h3>AI Feedback</h3>

          {answers.map((item, index) => (
            <div key={index} className="question-card">
              <h3>Question {index + 1}</h3>
              <p>{item.question}</p>
              <p>Your Score: {item.score}/10</p>
              <p>{item.feedback}</p>
            </div>
          ))}

          <button
            className="start-interview-btn"
            onClick={restartInterview}
          >
            <RotateCcw size={18} />
            Start New Interview
          </button>

        </div>

      ) : (

        <div className="active-interview">

          <div className="active-interview-header">

            <div>
              <h2>
                <Bot size={23} />
                AI Interview Session
              </h2>

              <p>{role} • {difficulty} Level</p>
            </div>

            <span>
              Question {currentQuestion + 1} / {questions.length}
            </span>

          </div>

          <div className="interview-progress">
            <div
              style={{
                width: `${((currentQuestion + 1) / questions.length) * 100}%`
              }}
            />
          </div>

          {currentFeedback && (
            <div className="question-card">
              <h3>Previous Answer Feedback</h3>
              <p>{currentFeedback}</p>
            </div>
          )}

          <div className="question-card">

            <span className="question-topic">
              {questions[currentQuestion]?.topic}
            </span>

            <h2>{questions[currentQuestion]?.question}</h2>

            <p>Write your answer in the box below.</p>

            <textarea
              placeholder="Type your answer here..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows="7"
            />

            {error && <p className="error-message">{error}</p>}

            <button
              className="submit-answer-btn"
              onClick={submitAnswer}
              disabled={!answer.trim() || loading}
            >
              <Send size={18} />

              {loading
                ? "Evaluating Answer..."
                : currentQuestion === questions.length - 1
                  ? "Finish Interview"
                  : "Submit & Next Question"}

              <ArrowRight size={18} />
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default Interviewer;
