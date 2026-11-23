import api from "./api";

// GET all tourist places
export const getDestinations = async () => {
  try {
    const response = await api.get("/tourist-places");

    return response.data.data || response.data.places || [];
  } catch (error) {
    console.error(
      "Get destinations error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// GET all travel packages
export const getTravelPackages = async () => {
  try {
    const response = await api.get("/travels");

    return response.data.travels || response.data.data || [];
  } catch (error) {
    console.error(
      "Get travel packages error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// GET single travel package
export const getTravelPackageById = async (id) => {
  try {
    const response = await api.get(`/travels/${id}`);

    return response.data.travel;
  } catch (error) {
    console.error("Get travel package error:", error);
    throw error;
  }
};