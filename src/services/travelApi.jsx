
const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const getTravelPackages = async () => {
  try {
    const response = await fetch(`${API_URL}/travels`);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const result = await response.json();

    console.log('Travel API Response:', result);

    // IMPORTANT: Backend returns travels, not data
    return result.travels || [];

  } catch (error) {
    console.error('Get travel packages error:', error);
    throw error;
  }
};
