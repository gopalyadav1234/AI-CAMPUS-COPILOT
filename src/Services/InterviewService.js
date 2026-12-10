
const API_URL = "http://localhost:5000/api/interviews";

// Login token lena
const getToken = () => {
  return localStorage.getItem("token");
};

// Backend API request handle karna
const request = async (url, options = {}) => {
  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...options.headers
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// Interview start karna
export const startInterview = (role, difficulty) => {
  return request("/start", {
    method: "POST",
    body: JSON.stringify({ role, difficulty })
  });
};

// Answer submit karna
export const submitInterviewAnswer = (interviewId, questionIndex, answer) => {
  return request("/answer", {
    method: "POST",
    body: JSON.stringify({
      interviewId,
      questionIndex,
      answer
    })
  });
};
