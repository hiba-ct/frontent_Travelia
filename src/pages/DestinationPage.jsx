
import { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Spinner,
} from "react-bootstrap";

import Header from "../components/Header.jsx";
import PageHero from "../components/PageHero.jsx";
import Footer from "../components/Footer.jsx";

import { getDestinations } from "../services/destinationApi.js";

import "../assets/styles/destination-page.css";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900";

export default function DestinationPage() {
  const { id } = useParams();
  const location = useLocation();

  const clickedPlace = location.state?.destination;

  const [place, setPlace] = useState(clickedPlace || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPlace = async () => {
      try {
        setLoading(true);
        setError("");

        const places = await getDestinations();

        const selectedPlace = places.find(
          (item) => String(item._id) === String(id)
        );

        if (!selectedPlace) {
          setPlace(null);
          setError("Tourist place not found.");
          return;
        }

        if (
          String(selectedPlace.status).toLowerCase() !== "active"
        ) {
          setPlace(null);
          setError("This destination is currently unavailable.");
          return;
        }

        setPlace(selectedPlace);
      } catch (err) {
        console.error("Destination error:", err);
        setError("Unable to load destination details.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlace();
  }, [id]);

  return (
    <>
      <Header />

      <main className="destination-page">

        {/* LOADING */}
        {loading && (
          <Container className="text-center py-5">
            <Spinner animation="border" variant="warning" />
            <p className="mt-3">Loading destination details...</p>
          </Container>
        )}

        {/* ERROR */}
        {!loading && error && (
          <Container className="text-center py-5">
            <h3>{error}</h3>

            <Link
              to="/destinations"
              className="btn btn-warning mt-3"
            >
              Back to Destinations
            </Link>
          </Container>
        )}

        {/* DESTINATION DETAILS FROM ADMIN */}
        {!loading && !error && place && (
          <>
            <PageHero
              title={place.name}
              breadcrumb={place.name}
            />

            <Container className="py-5">

              {/* IMAGE AND BASIC DETAILS */}
              <Row className="g-4 align-items-center">

                <Col lg={6}>
                  <div className="destination-image-wrapper">
                    <img
                      src={place.image || DEFAULT_IMAGE}
                      alt={place.name}
                      className="destination-main-image"
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_IMAGE;
                      }}
                    />
                  </div>
                </Col>

                <Col lg={6}>
                  <span className="destination-eyebrow">
                    Explore The World
                  </span>

                  <h1 className="destination-title">
                    {place.name}
                  </h1>

                  <p className="destination-location">
                    <i className="bi bi-geo-alt-fill me-2" />
                    {place.city}, {place.country}
                  </p>

                  <span className="badge bg-warning text-dark px-3 py-2 mb-4">
                    {place.category}
                  </span>

                  <h4 className="fw-bold">
                    About {place.name}
                  </h4>

                  <p className="destination-description">
                    {place.description}
                  </p>

                  <Link
                    to="/destinations"
                    className="btn btn-outline-dark mt-3"
                  >
                    Explore Other Destinations
                  </Link>
                </Col>

              </Row>

              {/* VISIT INFORMATION */}
              <div className="destination-info-section mt-5">

                <div className="text-center mb-4">
                  <span className="destination-eyebrow">
                    Plan Your Visit
                  </span>

                  <h2 className="fw-bold mt-2">
                    Destination Information
                  </h2>
                </div>

                <Row className="g-4">

                  <Col md={6} lg={3}>
                    <div className="destination-info-card">
                      <i className="bi bi-geo-alt" />
                      <h6>Place Name</h6>
                      <p>{place.name}</p>
                    </div>
                  </Col>

                  <Col md={6} lg={3}>
                    <div className="destination-info-card">
                      <i className="bi bi-buildings" />
                      <h6>City</h6>
                      <p>{place.city}</p>
                    </div>
                  </Col>

                  <Col md={6} lg={3}>
                    <div className="destination-info-card">
                      <i className="bi bi-globe" />
                      <h6>Country</h6>
                      <p>{place.country}</p>
                    </div>
                  </Col>

                  <Col md={6} lg={3}>
                    <div className="destination-info-card">
                      <i className="bi bi-tag" />
                      <h6>Category</h6>
                      <p>{place.category}</p>
                    </div>
                  </Col>

                  <Col md={6}>
                    <div className="destination-info-card">
                      <i className="bi bi-calendar-check" />
                      <h6>Best Time to Visit</h6>
                      <p>
                        {place.bestTimeToVisit || "Not specified"}
                      </p>
                    </div>
                  </Col>

                  <Col md={6}>
                    <div className="destination-info-card">
                      <i className="bi bi-cash-coin" />
                      <h6>Entry Fee</h6>
                      <p>
                        {Number(place.entryFee || 0) === 0
                          ? "Free Entry"
                          : `₹${Number(place.entryFee).toLocaleString("en-IN")}`}
                      </p>
                    </div>
                  </Col>

                </Row>
              </div>

            </Container>
          </>
        )}

      </main>

      <Footer />
    </>
  );
}
