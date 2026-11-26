
import api from "./api";

// REGISTER
export const registerAPI = async (userData) => {
  try {
    const response = await api.post("/auth/register", userData);
    return response.data;
  } catch (error) {
    console.error(
      "Register error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message || "Registration failed."
    );
  }
};

// LOGIN
export const loginAPI = async (loginData) => {
  try {
    const response = await api.post("/auth/login", loginData);

    // Save JWT token for future protected API requests
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );
    }

    return response.data;
  } catch (error) {
    console.error(
      "Login error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message || "Login failed."
    );
  }
};

// GET LOGGED-IN USER PROFILE
export const getProfileAPI = async () => {
  try {
    const response = await api.get("/auth/profile");
    return response.data.user;
  } catch (error) {
    console.error(
      "Profile error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// LOGOUT
export const logoutAPI = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("authToken");
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");
};
