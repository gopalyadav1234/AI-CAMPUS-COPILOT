
const API_URL = "http://localhost:5000/api/resources";

// Login token lena
const getToken = () => localStorage.getItem("token");

// Backend se resources fetch karna
export const getResources = async () => {
  const response = await fetch(API_URL, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  // Backend ka response read karna
  const data = await response.json();

  // Error aane par message show karna
  if (!response.ok) {
    throw new Error(data.message || "Resources load nahi ho paye");
  }

  return data;
};
