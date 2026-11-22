
const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

// GET all tourist places
export const getDestinations = async () => {
  const response = await fetch(`${API_URL}/tourist-places`);

  if (!response.ok) {
    throw new Error("Failed to fetch tourist places");
  }

  const result = await response.json();

  return result.data || [];
};

// GET all travel packages
export const getTravelPackages = async () => {
  const response = await fetch(`${API_URL}/travels`);

  if (!response.ok) {
    throw new Error("Failed to fetch travel packages");
  }

  const result = await response.json();

  return result.travels || result.data || [];
};
