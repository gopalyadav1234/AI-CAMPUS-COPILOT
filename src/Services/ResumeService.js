
const API_URL = "http://localhost:5000/api/resume";

// Login token lena
const getToken = () => localStorage.getItem("token");

// Backend API request bhejne ke liye common function
const request = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...options.headers
    }
  });

  // Backend response ko JSON mein convert karna
  const data = await response.json();

  // Error handle karna
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// Existing resume fetch karna
export const getResume = () => request(API_URL);

// New resume save karna
export const createResume = (resumeData) => request(API_URL, {
  method: "POST",
  body: JSON.stringify(resumeData)
});

// Existing resume update karna
export const updateResume = (resumeData) => request(API_URL, {
  method: "PUT",
  body: JSON.stringify(resumeData)
});
