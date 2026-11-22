
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Container, Row, Col, Form, Spinner } from "react-bootstrap";

import PageHero from "../components/PageHero.jsx";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";

import {
  getDestinations,
  getTravelPackages
} from "../services/destinationApi.js";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900";

// Convert destination name to URL slug
const slugify = (name) =>
  name
    ?.toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Compare city and country safely
const normalize = (value) =>
  String(value || "").trim().toLowerCase();

export default function DestinationPage() {

  const { slug } = useParams();

  const [destination, setDestination] = useState(null);
  const [packages, setPackages] = useState([]);

  const [maxPrice, setMaxPrice] = useState(2000);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch destination and matching travel packages
  const fetchDestinationDetails = async () => {

    try {

      setLoading(true);
      setError("");

      // Call both APIs
      const [placesData, travelsData] = await Promise.all([
        getDestinations(),
        getTravelPackages()
      ]);

      // Find destination using URL slug
      const selectedDestination = placesData.find(
        (place) => slugify(place.name) === slug
      );

      if (!selectedDestination) {
        setDestination(null);
        setPackages([]);
        setError("Destination not found.");
        return;
      }

      setDestination(selectedDestination);

      // Find packages matching destination city and country
      const matchingPackages = travelsData.filter((pkg) => {

        const sameCity =
          normalize(pkg.destination) ===
          normalize(selectedDestination.city);

        const sameCountry =
          normalize(pkg.country) ===
          normalize(selectedDestination.country);

        return (
          sameCity &&
          sameCountry &&
          normalize(pkg.status) === "active"
        );

      });

      setPackages(matchingPackages);

    } catch (err) {

      console.error("Destination details error:", err);

      setError("Unable to load destination details. Please try again.");

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    fetchDestinationDetails();
  }, [slug]);

  // Price filtering
  const filteredPackages = packages.filter(
    (pkg) => Number(pkg.price || 0) <= maxPrice
  );

  // Format package price
  const formatPrice = (pkg) => {

    try {

      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: pkg.currency || "INR",
        maximumFractionDigits: 0
      }).format(Number(pkg.price) || 0);

    } catch {

      return `${pkg.currency || "INR"} ${pkg.price}`;

    }
  };

  return (
    <>
      <Header />

      <main>

        {/* Loading */}
        {loading && (
          <Container className="text-center py-5">

            <Spinner animation="border" variant="warning" />

            <p className="mt-3">
              Loading destination...
            </p>

          </Container>
        )}

        {/* Error */}
        {!loading && error && (
          <Container className="text-center py-5">

            <h4>{error}</h4>

            <button
              className="btn btn-warning mt-3"
              onClick={fetchDestinationDetails}
            >
              Try Again
            </button>

            <div className="mt-3">
              <Link to="/destinations">
                Back to Destinations
              </Link>
            </div>

          </Container>
        )}

        {/* Destination Content */}
        {!loading && !error && destination && (
          <>

            {/* Dynamic Hero */}
            <PageHero
              title={`Destinations: ${destination.name}`}
              breadcrumb={destination.name}
            />

            <Container className="py-5">

              {/* Destination Information */}
              <div className="mb-5">

                <Row className="align-items-center g-4">

                  <Col lg={5}>

                    <img
                      src={destination.image || DEFAULT_IMAGE}
                      alt={destination.name}
                      className="w-100 rounded-4 shadow"
                      style={{
                        height: "320px",
                        objectFit: "cover"
                      }}
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_IMAGE;
                      }}
                    />

                  </Col>

                  <Col lg={7}>

                    <span className="text-warning fst-italic">
                      Explore The World
                    </span>

                    <h2 className="fw-bold mt-2">
                      {destination.name}
                    </h2>

                    <p className="text-muted">
                      📍 {destination.city}, {destination.country}
                    </p>

                    <span className="badge bg-warning text-dark mb-3">
                      {destination.category}
                    </span>

                    <p>
                      {destination.description}
                    </p>

                    {destination.bestTimeToVisit && (
                      <p>
                        <strong>Best time to visit:</strong>{" "}
                        {destination.bestTimeToVisit}
                      </p>
                    )}

                    <p>
                      <strong>Entry Fee:</strong>{" "}
                      {destination.entryFee || 0}
                    </p>

                  </Col>

                </Row>

              </div>

              <hr className="my-5" />

              {/* Packages Heading */}
              <div className="mb-4">

                <span className="text-warning fst-italic">
                  Discover Our Packages
                </span>

                <h2 className="fw-bold mt-2">
                  Explore Packages in {destination.name}
                </h2>

                <p className="text-muted">
                  Find the best travel packages for your next journey.
                </p>

              </div>

              <Row className="g-4">

                {/* Filter Sidebar */}
                <Col lg={3}>

                  <div className="p-4 border rounded-4 shadow-sm bg-white">

                    <div className="d-flex justify-content-between mb-3">

                      <strong>Filter By</strong>

                      <button
                        type="button"
                        onClick={() => setMaxPrice(2000)}
                        className="btn btn-link p-0 small text-decoration-none"
                      >
                        Clear all
                      </button>

                    </div>

                    <div className="mb-4">

                      <label className="fw-semibold small mb-2">
                        Destination
                      </label>

                      <Form.Check
                        type="checkbox"
                        label={destination.name}
                        checked
                        readOnly
                      />

                    </div>

                    <div className="mb-4">

                      <label className="fw-semibold small mb-2">
                        Maximum Price:{" "}
                        <strong>
                          {maxPrice}
                        </strong>
                      </label>

                      <Form.Range
                        min={0}
                        max={2000}
                        step={50}
                        value={maxPrice}
                        onChange={(e) =>
                          setMaxPrice(Number(e.target.value))
                        }
                      />

                    </div>

                    <div>
                      <strong>Available Packages</strong>

                      <p className="text-muted mb-0 mt-2">
                        {packages.length} packages
                      </p>
                    </div>

                  </div>

                </Col>

                {/* Package Cards */}
                <Col lg={9}>

                  {filteredPackages.length > 0 ? (

                    filteredPackages.map((pkg) => (

                      <div
                        key={pkg._id}
                        className="p-3 mb-4 border rounded-4 shadow-sm bg-white"
                      >

                        <Row className="align-items-center g-3">

                          {/* Package Image */}
                          <Col md={4}>

                            <img
                              src={pkg.image || destination.image || DEFAULT_IMAGE}
                              alt={pkg.title}
                              className="w-100 rounded-3"
                              style={{
                                height: "190px",
                                objectFit: "cover"
                              }}
                              onError={(e) => {
                                e.currentTarget.src = DEFAULT_IMAGE;
                              }}
                            />

                          </Col>

                          {/* Package Details */}
                          <Col md={5}>

                            <span className="badge bg-warning text-dark mb-2">
                              {pkg.category}
                            </span>

                            <h5 className="fw-bold">
                              {pkg.title}
                            </h5>

                            <p className="text-muted small mb-2">
                              {pkg.description}
                            </p>

                            <small className="fw-semibold">
                              📍 {pkg.destination}, {pkg.country}
                            </small>

                          </Col>

                          {/* Price Details */}
                          <Col md={3} className="text-md-end border-start">

                            <small className="text-muted d-block">
                              Duration
                            </small>

                            <strong className="d-block mb-2">
                              {pkg.duration} Days
                            </strong>

                            <h4 className="fw-bold text-dark">
                              {formatPrice(pkg)}
                            </h4>

                            <small className="text-muted">
                              Per package
                            </small>

                            <Link
                              to={`/tour/${pkg._id}`}
                              className="btn btn-warning w-100 fw-bold mt-3"
                            >
                              View Details
                            </Link>

                          </Col>

                        </Row>

                      </div>

                    ))

                  ) : (

                    <div className="text-center py-5 border rounded-4 bg-light">

                      <h5>No packages available</h5>

                      <p className="text-muted mb-0">
                        No active travel packages found for{" "}
                        {destination.name}.
                      </p>

                    </div>

                  )}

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
