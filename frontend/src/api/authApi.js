import API from "./client";
import * as mockAuth from "./mockAuth";

export const USE_MOCK_AUTH = import.meta.env.VITE_AUTH_MOCK === "true";

export const registerApi = async (userData) => {
  if (USE_MOCK_AUTH) {
    return mockAuth.register(userData);
  }

  const response = await API.post("/register", userData);
  return response.data;
};

export const loginApi = async (credentials) => {
  if (USE_MOCK_AUTH) {
    return mockAuth.login(credentials);
  }

  const response = await API.post("/login", credentials);
  return response.data;
};

export const logoutApi = async () => {
  if (USE_MOCK_AUTH) {
    return mockAuth.logout();
  }

  const response = await API.post("/logout");
  return response.data;
};
