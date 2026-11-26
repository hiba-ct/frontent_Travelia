
import api from "./api";

// =====================================
// CREATE RAZORPAY ORDER
// POST /api/payments/create-order
// =====================================

export const createPaymentOrder = async (bookingData) => {
  try {
    const response = await api.post(
      "/payments/create-order",
      bookingData
    );

    console.log("Payment order created:", response.data);

    return response.data;
  } catch (error) {
    console.error(
      "Create payment order error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "Unable to create payment order."
    );
  }
};

// =====================================
// VERIFY RAZORPAY PAYMENT
// POST /api/payments/verify
// =====================================

export const verifyPayment = async (paymentData) => {
  try {
    const response = await api.post(
      "/payments/verify",
      paymentData
    );

    console.log("Payment verification:", response.data);

    return response.data;
  } catch (error) {
    console.error(
      "Verify payment error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "Payment verification failed."
    );
  }
};

// =====================================
// MARK PAYMENT FAILED
// POST /api/payments/payment-failed
// =====================================

export const markPaymentFailed = async (paymentData) => {
  try {
    const response = await api.post(
      "/payments/payment-failed",
      paymentData
    );

    return response.data;
  } catch (error) {
    console.error(
      "Payment failed API error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "Unable to update payment status."
    );
  }
};

// =====================================
// GET MY BOOKINGS
// GET /api/payments/my-bookings
// =====================================

export const getMyBookings = async () => {
  try {
    const response = await api.get(
      "/payments/my-bookings"
    );

    console.log("My bookings:", response.data);

    return response.data;
  } catch (error) {
    console.error(
      "Get my bookings error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "Unable to fetch bookings."
    );
  }
};
