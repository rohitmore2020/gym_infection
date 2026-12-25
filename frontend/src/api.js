const rawApiUrl = (
  import.meta.env.VITE_API_URL || "http://localhost:8000/api"
).replace(/\/+$/, "");

const API_URL = rawApiUrl.endsWith("/api")
  ? rawApiUrl
  : `${rawApiUrl}/api`;

async function request(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Cannot connect to the research server. Please verify the API service is running and reachable."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Something went wrong.");
  }

  return data;
}

export const api = {
  access(data) {
    return request("/auth/access", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getMe() {
    return request("/me");
  },

  completePretest() {
    return request("/research/pretest-complete", {
      method: "POST",
    });
  },

  completeModule(moduleNumber) {
    return request(`/research/module/${moduleNumber}`, {
      method: "POST",
    });
  },

  completePosttest() {
    return request("/research/posttest-complete", {
      method: "POST",
    });
  },
};
