
const API_URL = "http://localhost:5000/api";

const getToken = () => {
  return localStorage.getItem("token");
};

const fetchAPI = async (url) => {
  const token = getToken();

  if (!token) {
    throw new Error("Token nahi mila. Please login again.");
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (response.status === 401) {
      console.error("Dashboard API Token Error:", data);
      throw new Error(data.message || "Session expired. Please login again.");
    }

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;

  } catch (error) {
    console.error("Dashboard API Error:", error);
    throw error;
  }
};

export const getDashboardData = () => {
  return fetchAPI(`${API_URL}/dashboard`);
};

export const getDashboardAnalytics = () => {
  return fetchAPI(`${API_URL}/analytics/study`);
};

export const getDashboardTasks = () => {
  return fetchAPI(`${API_URL}/study`);
};

export const getDashboardQuizAnalytics = () => {
  return fetchAPI(`${API_URL}/analytics/quiz`);
};
