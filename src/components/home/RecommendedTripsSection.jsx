
import React, { useEffect, useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';

import ArrowButton from '../common/ArrowButton.jsx';
import '../../assets/styles/recommended-trips.css';
import { getTravelPackages } from '../../services/travelApi.js';




const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900';

function RecommendedTripCard({ trip }) {
  const duration = Number(trip.duration) || 1;

  const formatPrice = () => {
    try {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: trip.currency || 'INR',
        maximumFractionDigits: 0,
      }).format(Number(trip.price) || 0);
    } catch {
      return `${trip.currency || 'INR'} ${trip.price}`;
    }
  };

  return (
    <div className="recommended-trip-card">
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

      <div className="recommended-trip-content">
        <Link
        to={`/tours/${trip._id}`}
          className="recommended-trip-name"
        >
          {trip.title}
        </Link>

        <p className="recommended-trip-location">
          Location: {trip.destination}, {trip.country}
        </p>

        <div className="recommended-trip-divider" />

        <div className="recommended-trip-info">
          <span>
            <i className="bi bi-calendar3"></i>
            {duration} Days
          </span>

          <span>
            <i className="bi bi-moon"></i>
            {Math.max(duration - 1, 0)} Nights
          </span>

          <span>
            <i className="bi bi-globe"></i>
            {trip.country}
          </span>
        </div>

        <div className="recommended-trip-divider" />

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
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RecommendedTripsSection() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        setLoading(true);
        setError('');

        // Get ALL travel packages from admin backend
        const data = await getTravelPackages();

        // Show only active packages
      const activeTrips = data.filter(
  (trip) =>
    String(trip.status).toLowerCase() === 'active'
);

// Show only 8 packages on Home page
setTrips(activeTrips.slice(0, 3));
      } catch (err) {
        console.error('Travel packages error:', err);

        setError(
          'Unable to load travel packages. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  return (
    <section className="recommended-trips-section">
      <div className="trips-flight-path">
        <span className="flight-plane flight-plane-one">
          <i className="bi bi-airplane-fill"></i>
        </span>

        <span className="flight-plane flight-plane-two">
          <i className="bi bi-airplane-fill"></i>
        </span>
      </div>

      <Container className="recommended-trips-container">
        <div className="recommended-trips-heading">
          <span className="recommended-trips-subtitle">
            Best Tours
          </span>

          <h2>Recommended Trips For Your</h2>
        </div>

        {loading && (
          <div className="text-center py-5">
            <div
              className="spinner-border text-primary"
              role="status"
            />
            <p className="mt-3">Loading travel packages...</p>
          </div>
        )}

        {!loading && error && (
          <div className="text-center py-5">
            <p className="text-danger">{error}</p>

            <button
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && trips.length === 0 && (
          <div className="text-center py-5">
            <h4>No travel packages available</h4>
            <p>New travel packages will appear here soon.</p>
          </div>
        )}

        {!loading && !error && trips.length > 0 && (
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
        )}

        {!loading && !error && trips.length > 0 && (
          <div className="recommended-trips-button">
            <ArrowButton to="/recommended-trips">
              View Tour
            </ArrowButton>
          </div>
        )}
      </Container>
    </section>
  );
}
