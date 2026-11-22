
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col, Spinner } from "react-bootstrap";

import Header from "../components/common/Header.jsx";
import PageHero from "../components/PageHero.jsx";
import Footer from "../components/home/Footer.jsx";

import { getDestinations } from "../services/destinationApi.js";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900";

const slugify = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function AllDestinationsPage() {

  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch destinations from Admin API
  const fetchDestinations = async () => {

    try {

      setLoading(true);
      setError("");

      const data = await getDestinations();

      // Show only active tourist places
      const activeDestinations = data.filter(
        (destination) =>
          String(destination.status).toLowerCase() === "active"
      );

      setDestinations(activeDestinations);

    } catch (err) {

      console.error("Destination fetching error:", err);

      setError("Unable to load destinations. Please try again.");

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    fetchDestinations();
  }, []);

  return (
    <>
      <Header />

      <main>

        <PageHero
          title="All Destinations"
          breadcrumb="Destinations"
        />

        <Container className="py-5">

          {/* Heading */}
          <div className="text-center mb-5">

            <span className="text-warning fst-italic">
              Explore The World
            </span>

            <h2 className="fw-bold">
              Choose Your Dream Destination
            </h2>

            <p className="text-muted mt-2">
              Discover amazing places for your next journey.
            </p>

          </div>

          {/* Loading */}
          {loading && (
            <div className="text-center py-5">

              <Spinner animation="border" variant="warning" />

              <p className="mt-3">
                Loading destinations...
              </p>

            </div>
          )}

          {/* Error */}
          {!loading && error && (

            <div className="text-center py-5">

              <p className="text-danger">{error}</p>

              <button
                className="btn btn-warning"
                onClick={fetchDestinations}
              >
                Try Again
              </button>

            </div>

          )}

          {/* Empty */}
          {!loading && !error && destinations.length === 0 && (

            <div className="text-center py-5">

              <h4>No destinations available</h4>

              <p className="text-muted">
                New destinations will appear here soon.
              </p>

            </div>

          )}

          {/* Destination Cards */}
          {!loading && !error && destinations.length > 0 && (

            <Row className="g-4">

              {destinations.map((dest) => (

                <Col
                  lg={4}
                  md={6}
                  sm={6}
                  xs={12}
                  key={dest._id}
                >

                  <Link
                    to={`/destination/${slugify(dest.name)}`}
                    state={{ destination: dest }}
                    className="text-decoration-none"
                  >

                    <div className="destination-card position-relative rounded-4 overflow-hidden shadow-sm">

                      <img
                        src={dest.image || DEFAULT_IMAGE}
                        alt={dest.name}
                        className="w-100"
                        loading="lazy"
                        style={{
                          height: "300px",
                          objectFit: "cover"
                        }}
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_IMAGE;
                        }}
                      />

                      <div className="destination-pill">

                        <span>{dest.name}</span>

                        <span>›</span>

                      </div>

                    </div>

                  </Link>

                </Col>

              ))}

            </Row>

          )}

        </Container>

      </main>

      <Footer />
    </>
  );
}
