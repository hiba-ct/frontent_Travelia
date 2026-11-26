import React, { useEffect, useMemo, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";

import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Alert,
  Spinner,
  Card,
} from "react-bootstrap";

import Header from "../components/Header.jsx";
import PageHero from "../components/PageHero.jsx";
import Footer from "../components/Footer.jsx";

import { getTravelPackageById } from "../services/travelApi.js";

import {
  createPaymentOrder,
  verifyPayment,
  markPaymentFailed,
} from "../services/paymentApi.js";

import "../assets/styles/booking-page.css";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1000";

function getToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("authToken") ||
    localStorage.getItem("accessToken") ||
    ""
  );
}

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

export default function BookingPage() {
  const { id } = useParams();
  const location = useLocation();

  const [travel, setTravel] = useState(
    location.state?.travel || null
  );

  const [loading, setLoading] = useState(!location.state?.travel);
  const [pageError, setPageError] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    travelDate: "",
    guests: 1,
    specialRequests: "",
    agreeTerms: false,
  });

  const [processing, setProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // FETCH PACKAGE BY ID
  useEffect(() => {
    if (!id) {
      setPageError("Travel package ID is missing.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    const loadPackage = async () => {
      try {
        setLoading(true);
        setPageError("");

        const packageData = await getTravelPackageById(id);

        if (!packageData) {
          throw new Error("Travel package not found.");
        }

        if (cancelled) return;

        if (
          String(packageData.status).toLowerCase() !== "active"
        ) {
          throw new Error("This travel package is not available.");
        }

        setTravel(packageData);
      } catch (error) {
        if (!cancelled) {
          setPageError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load package."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPackage();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const maxGuests = Math.min(
    Math.max(Number(travel?.travellers) || 10, 1),
    20
  );

  const unitPrice = Number(travel?.price) || 0;

  const totalPrice =
    unitPrice * Number(formData.guests || 1);

  const formatINR = useMemo(
    () => (amount) =>
      new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
      }).format(Number(amount) || 0),
    []
  );

  // FORM INPUT
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // BOOK AND PAY
  const handleBookingAndPay = async (event) => {
    event.preventDefault();

    setSubmitError("");
    setStatusMessage("");

    if (!getToken()) {
      setSubmitError("Please log in before booking.");
      return;
    }

    if (!formData.agreeTerms) {
      setSubmitError("Please accept the booking terms.");
      return;
    }

    if (!travel?._id) {
      setSubmitError("Travel package information is missing.");
      return;
    }

    if (String(travel.currency || "INR").toUpperCase() !== "INR") {
      setSubmitError("This payment checkout currently supports INR only.");
      return;
    }

    try {
      setProcessing(true);
      setStatusMessage("Loading payment checkout...");

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        throw new Error("Unable to load Razorpay checkout.");
      }

      // 1. Save booking and create order on backend
      const orderData = await createPaymentOrder({
        travelId: travel._id,
        guests: Number(formData.guests),
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        travelDate: formData.travelDate,
        specialRequests: formData.specialRequests.trim(),
      });

      if (!orderData.keyId || !orderData.orderId) {
        throw new Error("Payment order details are incomplete.");
      }

      setStatusMessage("Opening secure payment window...");

      // 2. Open Razorpay checkout
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Travelia",
        description: travel.title,
        order_id: orderData.orderId,

        prefill: {
          name: formData.fullName.trim(),
          email: formData.email.trim(),
          contact: formData.phone.trim(),
        },

        notes: {
          bookingId: String(orderData.bookingId),
        },

        theme: {
          color: "#ed7546",
        },

        handler: async (response) => {
          try {
            setStatusMessage("Verifying your payment...");

            // 3. Verify on backend
            const result = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            setConfirmedBooking({
              ...result.booking,
              paymentId: response.razorpay_payment_id,
            });
          } catch (error) {
            setSubmitError(
              error.message ||
                "Payment verification failed. Please contact support if money was deducted."
            );
          } finally {
            setProcessing(false);
            setStatusMessage("");
          }
        },

        modal: {
          ondismiss: async () => {
            try {
              await markPaymentFailed({
                orderId: orderData.orderId,
                reason: "Checkout closed by customer",
              });
            } catch (error) {
              console.error("Could not update payment status:", error);
            }

            setSubmitError("Payment window was closed.");
            setProcessing(false);
            setStatusMessage("");
          },
        },
      };

      const checkout = new window.Razorpay(options);

      checkout.on("payment.failed", async (response) => {
        const reason =
          response?.error?.description || "Payment failed.";

        try {
          await markPaymentFailed({
            orderId: orderData.orderId,
            reason,
          });
        } catch (error) {
          console.error(error);
        }

        setSubmitError(reason);
        setProcessing(false);
        setStatusMessage("");
      });

      checkout.open();
    } catch (error) {
      setSubmitError(
        error.message || "Unable to start booking."
      );

      setProcessing(false);
      setStatusMessage("");
    }
  };

  return (
    <>
      <Header />

      <main className="booking-page">
        <PageHero
          title={travel ? `Book: ${travel.title}` : "Booking Now"}
          breadcrumb="Booking & Payment"
        />

        <Container className="py-5">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="warning" />
              <p className="mt-3">Loading package details...</p>
            </div>
          ) : pageError ? (
            <Alert variant="danger">
              {pageError}
              <div className="mt-3">
                <Link to="/destinations" className="btn btn-warning">
                  Browse Destinations
                </Link>
              </div>
            </Alert>
          ) : confirmedBooking ? (
            <Card className="booking-success-card mx-auto p-4 shadow-sm">
              <div className="text-center">
                <i className="bi bi-check-circle-fill text-success display-3" />
                <h2 className="fw-bold mt-3">
                  Booking Confirmed!
                </h2>
                <p className="text-muted">
                  Your payment has been verified successfully.
                </p>
              </div>

              <div className="bg-light rounded p-3 my-3">
                <p>
                  <strong>Booking ID:</strong>{" "}
                  {confirmedBooking._id}
                </p>

                <p>
                  <strong>Package:</strong>{" "}
                  {confirmedBooking.packageTitle}
                </p>

                <p>
                  <strong>Guests:</strong>{" "}
                  {confirmedBooking.guests}
                </p>

                <p>
                  <strong>Payment ID:</strong>{" "}
                  {confirmedBooking.paymentId}
                </p>

                <p className="mb-0">
                  <strong>Amount paid:</strong>{" "}
                  {formatINR(
                    confirmedBooking.amountMinor / 100
                  )}
                </p>
              </div>

              <div className="text-center">
                <Link to="/" className="btn btn-warning me-2">
                  Home
                </Link>

                <Link to="/destinations" className="btn btn-outline-dark">
                  Explore More
                </Link>
              </div>
            </Card>
          ) : (
            <Row className="g-4">
              <Col lg={7}>
                <div className="booking-form-card">
                  <h3 className="fw-bold mb-2">
                    Traveller Details
                  </h3>

                  <p className="text-muted">
                    Enter your details to book this trip.
                  </p>

                  {submitError && (
                    <Alert variant="danger">
                      {submitError}
                    </Alert>
                  )}

                  {statusMessage && (
                    <Alert variant="info">
                      {statusMessage}
                    </Alert>
                  )}

                  <Form onSubmit={handleBookingAndPay}>
                    <Row className="g-3">
                      <Col md={6}>
                        <Form.Label>Full Name *</Form.Label>
                        <Form.Control
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          required
                        />
                      </Col>

                      <Col md={6}>
                        <Form.Label>Email *</Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                        />
                      </Col>

                      <Col md={6}>
                        <Form.Label>Phone *</Form.Label>
                        <Form.Control
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                        />
                      </Col>

                      <Col md={6}>
                        <Form.Label>Travel Date *</Form.Label>
                        <Form.Control
                          type="date"
                          name="travelDate"
                          min={new Date().toISOString().split("T")[0]}
                          value={formData.travelDate}
                          onChange={handleChange}
                          required
                        />
                      </Col>

                      <Col md={6}>
                        <Form.Label>Guests *</Form.Label>
                        <Form.Select
                          name="guests"
                          value={formData.guests}
                          onChange={handleChange}
                        >
                          {Array.from(
                            { length: maxGuests },
                            (_, index) => index + 1
                          ).map((number) => (
                            <option key={number} value={number}>
                              {number}{" "}
                              {number === 1 ? "Guest" : "Guests"}
                            </option>
                          ))}
                        </Form.Select>
                      </Col>

                      <Col xs={12}>
                        <Form.Label>Special Requests</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={3}
                          name="specialRequests"
                          value={formData.specialRequests}
                          onChange={handleChange}
                          placeholder="Any special requests?"
                        />
                      </Col>

                      <Col xs={12}>
                        <Form.Check
                          type="checkbox"
                          name="agreeTerms"
                          checked={formData.agreeTerms}
                          onChange={handleChange}
                          label="I accept the booking and payment terms."
                        />
                      </Col>

                      <Col xs={12}>
                        <Button
                          type="submit"
                          variant="warning"
                          className="w-100 fw-bold py-3"
                          disabled={processing}
                        >
                          {processing ? (
                            <>
                              <Spinner
                                size="sm"
                                animation="border"
                                className="me-2"
                              />
                              Processing...
                            </>
                          ) : (
                            `BOOK & PAY ${formatINR(totalPrice)}`
                          )}
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </div>
              </Col>

              <Col lg={5}>
                <aside className="booking-summary-card">
                  <img
                    src={travel?.image || DEFAULT_IMAGE}
                    alt={travel?.title}
                    className="booking-thumb"
                    onError={(event) => {
                      event.currentTarget.src = DEFAULT_IMAGE;
                    }}
                  />

                  <h4 className="mt-3">{travel?.title}</h4>

                  <p className="text-muted">
                    {travel?.destination}, {travel?.country}
                  </p>

                  <hr />

                  <p className="d-flex justify-content-between">
                    <span>Price per guest</span>
                    <strong>{formatINR(unitPrice)}</strong>
                  </p>

                  <p className="d-flex justify-content-between">
                    <span>Guests</span>
                    <strong>{formData.guests}</strong>
                  </p>

                  <hr />

                  <h4 className="d-flex justify-content-between">
                    <span>Total</span>
                    <strong>{formatINR(totalPrice)}</strong>
                  </h4>

                  <p className="small text-muted mt-3">
                    <i className="bi bi-shield-check text-success me-2" />
                    Secure payment through Razorpay.
                  </p>
                </aside>
              </Col>
            </Row>
          )}
        </Container>
      </main>

      <Footer />
    </>
  );
}