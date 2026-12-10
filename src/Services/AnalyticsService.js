
const API_URL = "http://localhost:5000/api";

// Login token lena
const getToken = () => localStorage.getItem("token");

// API se data fetch karna
const fetchAPI = async (url) => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// Dashboard statistics fetch karna
export const getAnalyticsDashboard = () => {
  return fetchAPI(`${API_URL}/dashboard`);
};

// Weekly study analytics fetch karna
export const getWeeklyAnalytics = () => {
  return fetchAPI(`${API_URL}/analytics/study`);
};

// Study tasks fetch karna
export const getAnalyticsTasks = () => {
  return fetchAPI(`${API_URL}/study`);
};

// Quiz analytics fetch karna
export const getQuizAnalytics = () => {
  return fetchAPI(`${API_URL}/analytics/quiz`);
};
