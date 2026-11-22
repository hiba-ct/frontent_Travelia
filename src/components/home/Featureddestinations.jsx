
import { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";

import ArrowButton from "../common/ArrowButton.jsx";
import useInView from "../../hooks/useInView.js";

import { getDestinations } from "../../services/destinationApi.js";
import { destinationColumns } from "../../data/Destinations.js";

import bg from "../../assets/images/destinations/bg.webp";
import edge from "../../assets/images/destinations/edge-cream.svg";

import "../../assets/styles/featured-destinations.css";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900";

const slugify = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function FeaturedDestinations() {

  const [sectionRef, seen] = useInView(0.2);

  const trackRef = useRef(null);
  const cursorRef = useRef(null);

  const drag = useRef({
    active: false,
    startX: 0,
    startScroll: 0,
    moved: 0,
  });

  const [hovering, setHovering] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch destinations from Admin API
  useEffect(() => {

    const fetchDestinations = async () => {

      try {

        setLoading(true);
        setError("");

        const data = await getDestinations();

        const activePlaces = data.filter(
          (place) =>
            String(place.status).toLowerCase() === "active"
        );

        setDestinations(activePlaces);

      } catch (err) {

        console.error("Destination API error:", err);

        setError("Unable to load destinations.");

      } finally {

        setLoading(false);

      }
    };

    fetchDestinations();

  }, []);

  // Preserve the existing visual column arrangement
  const columnCount = Math.max(
    destinationColumns?.length || 0,
    1
  );

  const columns = Array.from(
    { length: columnCount },
    (_, index) => ({
      type: destinationColumns?.[index]?.type || "default",

      items: destinations.filter(
        (_, placeIndex) => placeIndex % columnCount === index
      ),
    })
  );

  const handlePointerDown = (e) => {

    if (e.pointerType !== "mouse") return;

    drag.current = {
      active: true,
      startX: e.clientX,
      startScroll: trackRef.current.scrollLeft,
      moved: 0,
    };

    setDragging(true);
  };

  const handlePointerMove = (e) => {

    if (e.pointerType !== "mouse") return;

    if (cursorRef.current) {

      cursorRef.current.style.transform =
        `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;

    }

    if (!drag.current.active) return;

    const dx = e.clientX - drag.current.startX;

    drag.current.moved = Math.max(
      drag.current.moved,
      Math.abs(dx)
    );

    trackRef.current.scrollLeft =
      drag.current.startScroll - dx;

  };

  const endDrag = () => {

    drag.current.active = false;
    setDragging(false);

  };

  const handleClickCapture = (e) => {

    if (drag.current.moved > 5) {

      e.preventDefault();
      e.stopPropagation();

    }

    drag.current.moved = 0;

  };

  return (

    <section
      ref={sectionRef}
      className={`fd ${seen ? "is-visible" : ""}`}
    >

      <div
        className="fd__bg"
        style={{ backgroundImage: `url(${bg})` }}
        aria-hidden="true"
      />

      <div className="fd__fade" aria-hidden="true" />

      <img
        className="fd__edge"
        src={edge}
        alt=""
        aria-hidden="true"
      />

      <div className="fd__inner">

        {/* LEFT CONTENT - ORIGINAL DESIGN */}

        <div className="fd__text">

          <p className="fd__eyebrow">
            Best Tours
          </p>

          <h2>
            Featured Destinations to Inspire{" "}
            <em>Your Journey</em>
          </h2>

          <p className="fd__lead">
            Discover breathtaking destinations handpicked
            for unforgettable experiences. From tropical
            beaches to cultural landmarks, your next...
          </p>

          <ArrowButton to="/destinations">
            All Destinations
          </ArrowButton>

        </div>

        {/* RIGHT PANEL - API DATA */}

        <div className="fd__panel">

          {loading && (
            <div className="text-center py-5">
              Loading destinations...
            </div>
          )}

          {!loading && error && (
            <div className="text-center py-5">
              <p>{error}</p>

              <button onClick={() => window.location.reload()}>
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && destinations.length === 0 && (
            <div className="text-center py-5">
              <h4>No destinations available</h4>
              <p>New destinations will appear here soon.</p>
            </div>
          )}

          {!loading && !error && destinations.length > 0 && (

            <div
              ref={trackRef}
              className={`fd-track ${dragging ? "is-dragging" : ""}`}
              role="region"
              aria-label="Featured destinations"
              tabIndex={0}

              onPointerEnter={(e) =>
                e.pointerType === "mouse" && setHovering(true)
              }

              onPointerLeave={() => {
                setHovering(false);
                endDrag();
              }}

              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onClickCapture={handleClickCapture}
              onDragStart={(e) => e.preventDefault()}
            >

              {columns.map((col, i) => (

                <div
                  key={i}
                  className={`fd-col fd-col--${col.type}`}
                  style={{ "--i": i }}
                >

                  {col.items.map((place) => {

                    const slug = slugify(place.name);

                    return (

                      <Link
                        key={place._id}
                        to={`/destination/${slug}`}
                        state={{ destination: place }}
                        className="fd-card"
                        draggable={false}
                      >

                        <img
                          src={place.image || DEFAULT_IMAGE}
                          alt={place.name}
                          draggable={false}
                          loading="lazy"

                          onError={(e) => {
                            e.currentTarget.src = DEFAULT_IMAGE;
                          }}
                        />

                        <span className="fd-label">

                          {place.name}

                          <i
                            className="bi bi-chevron-right"
                            aria-hidden="true"
                          />

                        </span>

                      </Link>

                    );

                  })}

                </div>

              ))}

            </div>

          )}

        </div>

      </div>

      {/* ORIGINAL DRAG CURSOR */}

      <span
        ref={cursorRef}
        className={`fd-cursor ${
          hovering ? "is-active" : ""
        } ${dragging ? "is-down" : ""}`}
        aria-hidden="true"
      >
        DRAG
      </span>

    </section>

  );
}
