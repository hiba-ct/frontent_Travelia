import api from "./api";

// GET all travel packages
export const getTravelPackages = async () => {
  try {
    const response = await api.get("/travels");

    console.log("Travel API Response:", response.data);

    // Backend returns { success, count, travels }
    return response.data.travels || [];

  } catch (error) {
    console.error(
      "Get travel packages error:",
      error.response?.data || error.message
    );

    throw error;
  }
};