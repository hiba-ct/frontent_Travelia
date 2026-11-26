
import { useEffect, useState } from "react";
import { Container, Navbar, Form } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Navigation from "./Navigation.jsx";
import logo from "../../assets/images/hero/logo.svg";

export default function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const navigate = useNavigate();

  useEffect(() => {
    const updateAuth = () => {
      setIsLoggedIn(!!localStorage.getItem("token"));
    };

    window.addEventListener("authChanged", updateAuth);
    window.addEventListener("storage", updateAuth);

    return () => {
      window.removeEventListener("authChanged", updateAuth);
      window.removeEventListener("storage", updateAuth);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setIsLoggedIn(false);
    window.dispatchEvent(new Event("authChanged"));

    navigate("/", { replace: true });
  };

  return (
    <Navbar expand="lg" variant="dark" className="travlia-header">
      <Container>
        <Navbar.Brand as={Link} to="/">
          <img src={logo} alt="Travlia" height="34" />
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-nav" />

        <Navbar.Collapse id="main-nav">
          <Navigation />

          <div className="d-flex align-items-center gap-3 mt-3 mt-lg-0">
            <Form
              className="header-search"
              onSubmit={(e) => e.preventDefault()}
            >
              <Form.Control
                type="search"
                placeholder="Search..."
                aria-label="Search"
              />
              <i className="bi bi-search" aria-hidden="true" />
            </Form>

            {isLoggedIn ? (
              <button
                type="button"
                className="header-auth-btn logout-btn"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right me-1" />
                Logout
              </button>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link to="/login" className="header-auth-btn login-btn">
                  Login
                </Link>

                <Link
                  to="/register"
                  className="header-auth-btn register-btn"
                >
                  Register
                </Link>
              </div>
            )}

            <button
              type="button"
              className="grid-btn"
              aria-label="Open side menu"
            >
              <i className="bi bi-grid-3x3-gap-fill" aria-hidden="true" />
            </button>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
