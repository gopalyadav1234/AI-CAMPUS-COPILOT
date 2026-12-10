
const API_URL = "http://localhost:5000/api/study-sessions";

const getToken = () => localStorage.getItem("token");

const request = async (url, options = {}) => {
  const response = await fetch(url, {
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

export const getActiveStudySession = () => {
  return request(`${API_URL}/active`);
};

export const startStudySession = (studyPlanId) => {
  return request(`${API_URL}/start`, {
    method: "POST",
    body: JSON.stringify({ studyPlanId })
  });
};

export const pauseStudySession = (id) => {
  return request(`${API_URL}/pause/${id}`, {
    method: "PUT"
  });
};

export const resumeStudySession = (id) => {
  return request(`${API_URL}/resume/${id}`, {
    method: "PUT"
  });
};

export const stopStudySession = (id) => {
  return request(`${API_URL}/stop/${id}`, {
    method: "PUT"
  });
};
