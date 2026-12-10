
const API_URL = "http://localhost:5000/api/settings";

// Local storage se login token lena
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

  // Backend ka response JSON mein convert karna
  const data = await response.json();

  // Agar request fail hoti hai toh error throw karna
  if (!response.ok) {
    throw new Error(data.message || "Settings request failed");
  }

  return data;
};

// User ki settings fetch karna
export const getSettings = () => {
  return request("/");
};

// User ki settings update karna
export const updateSettings = (settings) => {
  return request("/", {
    method: "PUT",
    body: JSON.stringify(settings)
  });
};
