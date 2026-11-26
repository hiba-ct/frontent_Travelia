import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Container, Row, Col, Spinner, Badge, Button } from "react-bootstrap";

import Header from "../components/Header.jsx";
import PageHero from "../components/PageHero.jsx";
import Footer from "../components/Footer.jsx";
import { getTravelPackageById } from "../services/travelApi.js";
import "../assets/styles/package-details.css";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200";

export default function PackageDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [travel, setTravel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPackage = useCallback(async () => {
    if (!id) {
      setError("Travel package ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const packageData = await getTravelPackageById(id);

      if (!packageData) {
        throw new Error("Travel package not found.");
      }

      if (String(packageData.status).toLowerCase() !== "active") {
        throw new Error("This travel package is currently unavailable.");
      }

      setTravel(packageData);
    } catch (err) {
      console.error("Package details error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load package details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPackage();
  }, [fetchPackage]);

  const formatPrice = (price, currency) => {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: currency || "INR",
        maximumFractionDigits: 0,
      }).format(Number(price) || 0);
    } catch {
      return `${currency || "INR"} ${Number(price) || 0}`;
    }
  };

  const handleBooking = () => {
    if (!travel) return;
    navigate(`/booking/${travel._id}`, {
      state: { travel },
    });
  };

  const duration = Number(travel?.duration) || 1;
  const nights = Math.max(duration - 1, 0);

  return (
    <>
      <Header />

      <main className="package-details-page">
        {/* LOADING STATE */}
        {loading && (
          <Container className="text-center py-5 my-5">
            <Spinner animation="border" variant="warning" />
            <p className="mt-3 text-muted mb-0">Loading package details...</p>
          </Container>
        )}

        {/* ERROR STATE */}
        {!loading && error && (
          <Container className="text-center py-5 my-5">
            <div className="p-5 rounded-4 border bg-light mx-auto" style={{ maxWidth: "600px" }}>
              <h3 className="fw-bold text-dark">{error}</h3>
              <p className="text-muted mt-2 mb-4">
                Please try again or explore our other travel packages.
              </p>
              <div className="d-flex flex-wrap justify-content-center gap-2">
                <Button variant="warning" className="fw-bold px-4" onClick={fetchPackage}>
                  Retry
                </Button>
                <Link to="/" className="btn btn-dark fw-semibold px-4">
                  Back to Home
                </Link>
                <Link to="/destinations" className="btn btn-outline-dark fw-semibold px-4">
                  Explore Destinations
                </Link>
              </div>
            </div>
          </Container>
        )}

        {/* PACKAGE DETAILS CONTENT */}
        {!loading && !error && travel && (
          <>
            <PageHero
              title={travel.title}
              breadcrumb="Package Details"
            />

            <Container className="py-5">
              <Row className="g-5 align-items-start">
                {/* LEFT COLUMN: MAIN DETAILS */}
                <Col lg={8}>
                  {/* Main Image */}
                  <div className="package-image-wrapper shadow-sm mb-4">
                    <img
                      src={travel.image || DEFAULT_IMAGE}
                      alt={travel.title}
                      className="package-main-image"
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_IMAGE;
                      }}
                    />
                  </div>

                  {/* Title, Category & Location */}
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <Badge bg="warning" text="dark" className="px-3 py-2 rounded-pill">
                          {travel.category || "Travel"}
                        </Badge>
                        <Badge bg="success" className="px-3 py-2 rounded-pill text-capitalize">
                          {travel.status}
                        </Badge>
                      </div>

                      <h1 className="fw-bold package-title mb-2">
                        {travel.title}
                      </h1>

                      <p className="text-muted mb-0">
                        <i className="bi bi-geo-alt-fill text-warning me-2" />
                        {travel.destination}, {travel.country}
                      </p>
                    </div>
                  </div>

                  <hr className="my-4" />

                  {/* KEY HIGHLIGHTS GRID */}
                  <h4 className="fw-bold mb-4 package-section-heading">
                    Package Overview & Specs
                  </h4>

                  <Row className="g-3 mb-5">
                    <Col sm={6} md={3}>
                      <div className="package-info-card">
                        <i className="bi bi-calendar3" />
                        <small>Duration</small>
                        <strong>
                          {duration} {duration === 1 ? "Day" : "Days"}
                          {nights > 0 ? ` / ${nights}N` : ""}
                        </strong>
                      </div>
                    </Col>

                    <Col sm={6} md={3}>
                      <div className="package-info-card">
                        <i className="bi bi-people" />
                        <small>Max Travellers</small>
                        <strong>{travel.travellers || 1} People</strong>
                      </div>
                    </Col>

                    <Col sm={6} md={3}>
                      <div className="package-info-card">
                        <i className="bi bi-tags" />
                        <small>Category</small>
                        <strong>{travel.category || "General"}</strong>
                      </div>
                    </Col>

                    <Col sm={6} md={3}>
                      <div className="package-info-card">
                        <i className="bi bi-currency-exchange" />
                        <small>Starting Price</small>
                        <strong>{formatPrice(travel.price, travel.currency)}</strong>
                      </div>
                    </Col>
                  </Row>

                  {/* DESCRIPTION */}
                  <section className="mb-5">
                    <h4 className="fw-bold mb-3 package-section-heading">
                      About This Package
                    </h4>
                    <p className="package-description mb-0">
                      {travel.description ||
                        "Explore this beautiful destination with our curated travel package."}
                    </p>
                  </section>

                  {/* DESTINATION SUMMARY BOX */}
                  <section className="package-destination-box p-4 p-md-5 rounded-4">
                    <h4 className="fw-bold mb-4 package-section-heading">
                      Destination & Availability
                    </h4>

                    <Row className="g-3">
                      <Col sm={6}>
                        <div className="package-meta-item">
                          <span className="text-muted small d-block">Destination</span>
                          <strong className="text-dark">{travel.destination}</strong>
                        </div>
                      </Col>

                      <Col sm={6}>
                        <div className="package-meta-item">
                          <span className="text-muted small d-block">Country</span>
                          <strong className="text-dark">{travel.country}</strong>
                        </div>
                      </Col>

                      <Col sm={6}>
                        <div className="package-meta-item">
                          <span className="text-muted small d-block">Category</span>
                          <strong className="text-dark">{travel.category || "Travel"}</strong>
                        </div>
                      </Col>

                      <Col sm={6}>
                        <div className="package-meta-item">
                          <span className="text-muted small d-block">Available From</span>
                          <strong className="text-dark">
                            {travel.availableDate
                              ? new Date(travel.availableDate).toLocaleDateString()
                              : "Contact us for availability"}
                          </strong>
                        </div>
                      </Col>
                    </Row>
                  </section>
                </Col>

                {/* RIGHT COLUMN: STICKY BOOKING SIDEBAR */}
                <Col lg={4}>
                  <aside className="package-booking-card">
                    <small className="text-muted text-uppercase fw-semibold">
                      Package Price
                    </small>

                    <div className="d-flex align-items-baseline gap-2 mt-1">
                      <h2 className="fw-bold text-dark mb-0">
                        {formatPrice(travel.price, travel.currency)}
                      </h2>
                      <span className="text-muted small">/ per traveller</span>
                    </div>

                    <hr className="my-4" />

                    <div className="package-summary-list mb-4">
                      <div className="d-flex justify-content-between py-2 border-bottom">
                        <span className="text-muted">Duration</span>
                        <strong className="text-dark">{duration} Days</strong>
                      </div>

                      <div className="d-flex justify-content-between py-2 border-bottom">
                        <span className="text-muted">Max Travellers</span>
                        <strong className="text-dark">{travel.travellers || 1}</strong>
                      </div>

                      <div className="d-flex justify-content-between py-2 border-bottom">
                        <span className="text-muted">Category</span>
                        <strong className="text-dark">{travel.category || "Travel"}</strong>
                      </div>

                      <div className="d-flex justify-content-between py-2">
                        <span className="text-muted">Country</span>
                        <strong className="text-dark">{travel.country}</strong>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="warning"
                      className="w-100 fw-bold py-3 rounded-3 package-book-btn"
                      onClick={handleBooking}
                    >
                      <i className="bi bi-calendar-check me-2" />
                      BOOKING NOW
                    </Button>

                    <p className="text-muted text-center small mt-3 mb-0">
                      Start planning your dream journey today.
                    </p>
                  </aside>
                </Col>
              </Row>
            </Container>
          </>
        )}
      </main>

      <Footer />
    </>
  );
}