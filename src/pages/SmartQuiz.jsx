
import { useState } from "react";

// Quiz page ke icons import karna
import {
  Brain,
  Play,
  Trophy,
  Clock,
  BookOpen,
  CheckCircle
} from "lucide-react";

// Quiz load aur submit karne wale functions import karna
import {
  getQuizQuestions,
  submitQuiz
} from "../Services/QuizService.js";

function SmartQuiz() {

  // Quiz settings ki states
  const [subject, setSubject] = useState("DSA");
  const [difficulty, setDifficulty] = useState("Easy");
  const [totalQuestions, setTotalQuestions] = useState("10");

  // Quiz ki states
  const [started, setStarted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [finished, setFinished] = useState(false);

  // Quiz result store karna
  const [result, setResult] = useState(null);

  // Backend se quiz questions load karna
  const startQuiz = async () => {
    try {
      setLoading(true);
      setError("");

      // Selected settings backend ko bhejna
      const data = await getQuizQuestions(
        subject,
        difficulty,
        totalQuestions
      );

      // Backend response se questions nikalna
      const quizQuestions = Array.isArray(data)
        ? data
        : data.data || data.questions || data.quizzes || [];

      // Questions nahi mile to error show karna
      if (quizQuestions.length === 0) {
        setError("Is subject aur difficulty ke questions nahi mile.");
        return;
      }

      // Questions aur quiz states update karna
      setQuestions(quizQuestions);
      setAnswers({});
      setCurrentIndex(0);
      setFinished(false);
      setResult(null);
      setStarted(true);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // User ka selected answer store karna
  const selectAnswer = (answer) => {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [currentIndex]: answer
    }));
  };

  // Quiz submit karke backend se result lena
  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setError("");

      // Questions ke IDs aur selected answers collect karna
      const submittedAnswers = questions.map((question, index) => ({
        questionId: question._id,
        selectedAnswer: answers[index] || ""
      }));

      // Quiz details backend ko bhejna
      const response = await submitQuiz({
        subject,
        difficulty,
        answers: submittedAnswers
      });

      // Backend ka result store karna
      setResult(response.result);

      // Result screen show karna
      setFinished(true);

    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Quiz settings par wapas jana
  const backToSettings = () => {
    setStarted(false);
    setQuestions([]);
    setAnswers({});
    setCurrentIndex(0);
    setFinished(false);
    setResult(null);
    setError("");
  };

  // Current question nikalna
  const currentQuestion = questions[currentIndex];

  return (
    <div className="quiz-page">

      {/* Page heading */}
      <div className="quiz-header">
        <div>
          <h1>Smart Quiz 🧠</h1>
          <p>Test your knowledge and improve your skills.</p>
        </div>
      </div>

      {/* Quiz start hone se pehle settings show karna */}
      {!started ? (

        <div className="quiz-container">

          {/* Quiz banner */}
          <div className="quiz-banner">
            <Brain size={45} />

            <div>
              <h2>Ready for a Challenge?</h2>
              <p>Select your preferences and start your quiz.</p>
            </div>
          </div>

          {/* Quiz settings form */}
          <div className="quiz-form">

            <h2>Configure Your Quiz</h2>

            {/* Subject select karna */}
            <div className="quiz-field">
              <label>Select Subject</label>

              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                <option value="DSA">Data Structures & Algorithms</option>
                <option value="DBMS">DBMS</option>
                <option value="JavaScript">JavaScript</option>
                <option value="Operating Systems">Operating Systems</option>
              </select>
            </div>

            {/* Difficulty select karna */}
            <div className="quiz-field">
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

            {/* Questions ki quantity select karna */}
            <div className="quiz-field">
              <label>Number of Questions</label>

              <select
                value={totalQuestions}
                onChange={(e) => setTotalQuestions(e.target.value)}
              >
                <option value="5">5 Questions</option>
                <option value="10">10 Questions</option>
                <option value="15">15 Questions</option>
                <option value="20">20 Questions</option>
              </select>
            </div>

            {/* Quiz ki information show karna */}
            <div className="quiz-info">

              <div>
                <BookOpen size={20} />
                <span>{totalQuestions} Questions</span>
              </div>

              <div>
                <Clock size={20} />
                <span>{Number(totalQuestions) * 2} Minutes</span>
              </div>

              <div>
                <Trophy size={20} />
                <span>{difficulty} Level</span>
              </div>

            </div>

            {/* API error show karna */}
            {error && <p className="quiz-error">{error}</p>}

            {/* Quiz start karna */}
            <button
              className="start-quiz-btn"
              onClick={startQuiz}
              disabled={loading}
            >
              <Play size={19} />
              {loading ? "Loading Quiz..." : "Start Quiz"}
            </button>

          </div>
        </div>

      ) : (

        /* Quiz start hone ke baad questions ya result show karna */
        <div className="quiz-started">

          {!finished ? (
            <>
              {/* Quiz heading */}
              <h2>{subject} Quiz</h2>

              {/* Question number show karna */}
              <p>
                Question {currentIndex + 1} of {questions.length}
              </p>

              {/* Current question show karna */}
              <h3>{currentQuestion.questionText}</h3>

              {/* Question ke options show karna */}
              <div>
                {currentQuestion.options.map((option, index) => (
                  <label
                    key={index}
                    style={{
                      display: "block",
                      margin: "12px 0",
                      cursor: "pointer"
                    }}
                  >
                    {/* Answer select karna */}
                    <input
                      type="radio"
                      name={`question-${currentIndex}`}
                      value={option}
                      checked={answers[currentIndex] === option}
                      onChange={() => selectAnswer(option)}
                    />

                    {" "}{option}
                  </label>
                ))}
              </div>

              {/* Next question par jana */}
              {currentIndex < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIndex(currentIndex + 1)}
                >
                  Next Question
                </button>
              ) : (

                /* Last question par quiz submit karna */
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Finish Quiz"}
                </button>
              )}

              {/* Previous question par jana */}
              {currentIndex > 0 && (
                <button
                  onClick={() => setCurrentIndex(currentIndex - 1)}
                  style={{ marginLeft: "10px" }}
                >
                  Previous
                </button>
              )}

              {/* Submit error show karna */}
              {error && <p className="quiz-error">{error}</p>}
            </>
          ) : (

            /* Quiz complete hone par result show karna */
            <>
              <CheckCircle size={45} />

              <h2>Quiz Completed!</h2>

              <p>Total Questions: {result?.totalQuestions}</p>
              <p>Correct Answers: {result?.correctAnswers}</p>
              <p>Wrong Answers: {result?.wrongAnswers}</p>

              <p>
                Score: {result?.score} / {result?.totalMarks}
              </p>

              <h3>Percentage: {result?.percentage}%</h3>

              {/* Settings page par wapas jana */}
              <button onClick={backToSettings}>
                Back to Settings
              </button>
            </>
          )}

        </div>
      )}

    </div>
  );
}

// Component export karna
export default SmartQuiz;
