
import { useEffect, useState } from "react";
import { Container, Row, Col, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";

import Header from "../components/common/Header.jsx";
import Footer from "../components/home/Footer.jsx";
import PageHero from "../components/PageHero.jsx";

import { getTravelPackages } from "../services/travelApi.js";

import "../assets/styles/all-recommended-trips.css";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900";

const truncateDescription = (description, maxLength = 100) => {
  if (!description) {
    return "Discover this amazing travel experience.";
  }

  if (description.length <= maxLength) {
    return description;
  }

  return description.slice(0, maxLength).trimEnd() + "...";
};

function RecommendedTripCard({ trip }) {
  const duration = Number(trip.duration) || 1;

  const formatPrice = () => {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: trip.currency || "INR",
        maximumFractionDigits: 0,
      }).format(Number(trip.price) || 0);
    } catch {
      return `${trip.currency || "INR"} ${trip.price}`;
    }
  };

  return (
    <div className="recommended-trip-card">

      {/* IMAGE */}
      <Link
        to={`/tours/${trip._id}`}
        className="recommended-trip-image-link"
      >
        <div className="recommended-trip-image">
          <img
            src={trip.image || DEFAULT_IMAGE}
            alt={trip.title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = DEFAULT_IMAGE;
            }}
          />
        </div>
      </Link>

      {/* CONTENT */}
      <div className="recommended-trip-content">

        <Link
          to={`/tours/${trip._id}`}
          className="recommended-trip-name"
        >
          {trip.title}
        </Link>

        <p className="recommended-trip-location">
          <i className="bi bi-geo-alt-fill me-1" />
          {trip.destination}, {trip.country}
        </p>

        {/* SHORT DESCRIPTION */}
        <p className="recommended-trip-description">
          {truncateDescription(trip.description, 100)}
        </p>

        <div className="recommended-trip-divider" />

        {/* TRIP INFORMATION */}
        <div className="recommended-trip-info">
          <span>
            <i className="bi bi-calendar3" />
            {duration} Days
          </span>

          <span>
            <i className="bi bi-moon" />
            {Math.max(duration - 1, 0)} Nights
          </span>

          <span>
            <i className="bi bi-globe" />
            {trip.country}
          </span>
        </div>

        <div className="recommended-trip-divider" />

        {/* PRICE AND BUTTON */}
        <div className="recommended-trip-footer">

          <div className="recommended-trip-price">
            <small>Starting From</small>
            <strong>{formatPrice()}</strong>
          </div>

          <Link
            to={`/tours/${trip._id}`}
            className="recommended-view-btn"
          >
            View Tour
            <i className="bi bi-arrow-right ms-1" />
          </Link>

        </div>
      </div>
    </div>
  );
}

export default function AllRecommendedTripsPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTrips = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getTravelPackages();

      const activeTrips = data.filter(
        (trip) =>
          String(trip.status).toLowerCase() === "active"
      );

      setTrips(activeTrips);

    } catch (err) {
      console.error("Travel packages error:", err);

      setError(
        "Unable to load travel packages. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  return (
    <>
      <Header />

      <main className="all-recommended-page">

        <PageHero
          title="Recommended Trips"
          breadcrumb="Recommended Trips"
        />

        <section className="recommended-trips-section all-recommended-section">

          <Container className="recommended-trips-container">

            {/* HEADING */}
            <div className="recommended-trips-heading">

              <span className="recommended-trips-subtitle">
                Best Tours
              </span>

              <h2>Recommended Trips For Your Journey</h2>

              <p className="all-recommended-intro">
                Explore our handpicked travel packages and discover
                unforgettable experiences around the world.
              </p>

            </div>

            {/* LOADING */}
            {loading && (
              <div className="text-center py-5">

                <Spinner
                  animation="border"
                  variant="warning"
                />

                <p className="mt-3">
                  Loading travel packages...
                </p>

              </div>
            )}

            {/* ERROR */}
            {!loading && error && (
              <div className="text-center py-5">

                <p className="text-danger">{error}</p>

                <button
                  className="btn btn-warning"
                  onClick={fetchTrips}
                >
                  Try Again
                </button>

              </div>
            )}

            {/* EMPTY */}
            {!loading && !error && trips.length === 0 && (
              <div className="text-center py-5">

                <h4>No travel packages available</h4>

                <p className="text-muted">
                  New travel packages will appear here soon.
                </p>

              </div>
            )}

            {/* ALL TRIPS */}
            {!loading && !error && trips.length > 0 && (
              <>
                <div className="all-recommended-count">
                  Showing {trips.length} travel packages
                </div>

                <Row className="recommended-trips-grid">

                  {trips.map((trip) => (
                    <Col
                      lg={4}
                      md={6}
                      sm={6}
                      xs={12}
                      key={trip._id}
                      className="recommended-trip-column"
                    >
                      <RecommendedTripCard trip={trip} />
                    </Col>
                  ))}

                </Row>
              </>
            )}

            {/* BACK BUTTON */}
            {!loading && !error && trips.length > 0 && (
              <div className="recommended-trips-button">

                <Link
                  to="/"
                  className="all-recommended-back-btn"
                >
                  <i className="bi bi-arrow-left me-2" />
                  Back to Home
                </Link>

              </div>
            )}

          </Container>

        </section>

      </main>

      <Footer />
    </>
  );
}
