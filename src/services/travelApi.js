
import api from "./api";

// GET ALL TRAVEL PACKAGES
export const getTravelPackages = async () => {
  try {
    const response = await api.get("/travels");

    console.log("Travel API Response:", response.data);

    return response.data.travels || [];
  } catch (error) {
    console.error(
      "Get travel packages error:",
      error.response?.data || error.message
    );

    throw error;
  }
};

// GET SINGLE TRAVEL PACKAGE BY ID
export const getTravelPackageById = async (id) => {
  try {
    const response = await api.get(`/travels/${id}`);

    console.log("Single Travel Package:", response.data);

    return response.data.travel;
  } catch (error) {
    console.error(
      "Get single travel package error:",
      error.response?.data || error.message
    );

    throw error;
  }
};
