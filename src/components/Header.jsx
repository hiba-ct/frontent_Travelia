
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../assets/styles/Header.css"; // Import the CSS file for styling

function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const navigate = useNavigate();

  useEffect(() => {
    const updateAuth = () => {
      setIsLoggedIn(!!localStorage.getItem("token"));
    };

    window.addEventListener("storage", updateAuth);
    window.addEventListener("authChanged", updateAuth);

    return () => {
      window.removeEventListener("storage", updateAuth);
      window.removeEventListener("authChanged", updateAuth);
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
    <header className="travelia-header">
      <div className="header-container">
        <Link to="/" className="travelia-logo">
          Travelia
        </Link>

        <nav className="header-nav">
          <Link to="/">Home</Link>
          <Link to="/destinations">Destinations</Link>
          <Link to="/tours">Tours</Link>
        </nav>

        <div className="header-auth">
          {isLoggedIn ? (
            <>
              <button
                className="auth-btn logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="auth-btn login-btn">
                Login
              </Link>

              <Link to="/register" className="auth-btn register-btn">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
