
const API_URL = "http://localhost:5000/api/study";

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

// Study tasks fetch karna
export const getStudyTasks = () => {
  return request(API_URL);
};

// New task add karna
export const addStudyTask = (task) => {
  return request(API_URL, {
    method: "POST",
    body: JSON.stringify(task)
  });
};

// Existing task update karna
export const updateStudyTask = (id, task) => {
  return request(`${API_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(task)
  });
};

// Task delete karna
export const deleteStudyTask = (id) => {
  return request(`${API_URL}/${id}`, {
    method: "DELETE"
  });
};
