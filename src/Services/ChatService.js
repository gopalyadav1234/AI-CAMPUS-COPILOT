
const API_URL = "http://localhost:5000/api/chat";

// Login token lena
const getToken = () => {
  return localStorage.getItem("token");
};

// Backend API request handle karna
const request = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...options.headers
    }
  });

  // Backend response lena
  const data = await response.json();

  // Error check karna
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// AI ko message send karna
export const sendChatMessage = (message) => {
  return request(`${API_URL}/message`, {
    method: "POST",
    body: JSON.stringify({ message })
  });
};

// Purani chat fetch karna
export const getChatHistory = () => {
  return request(`${API_URL}/history`);
};

// Chat history clear karna
export const clearChatHistory = () => {
  return request(`${API_URL}/clear`, {
    method: "DELETE"
  });
};
