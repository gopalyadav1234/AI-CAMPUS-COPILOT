
const API_URL = "http://localhost:5000/api/quizzes";

// Login token lene ke liye
const getToken = () => localStorage.getItem("token");

// Backend se quiz questions lane ke liye
export const getQuizQuestions = async (subject, difficulty, totalQuestions) => {

  // API ke liye query parameters banana
  const params = new URLSearchParams({
    subject,
    difficulty,
    limit: totalQuestions
  });

  // Backend ko request bhejna
  const response = await fetch(`${API_URL}?${params}`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  // Backend ka response read karna
  const data = await response.json();

  // Error aane par message show karna
  if (!response.ok) {
    throw new Error(data.message || "Quiz load nahi ho paya");
  }

  return data;
};

// Quiz ke answers backend ko submit karne ke liye
export const submitQuiz = async (quizData) => {

  // Backend ko answers bhejna
  const response = await fetch(`${API_URL}/submit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(quizData)
  });

  // Backend ka result read karna
  const data = await response.json();

  // Error aane par message show karna
  if (!response.ok) {
    throw new Error(data.message || "Quiz submit nahi hua");
  }

  return data;
};
