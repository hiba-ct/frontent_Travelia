
import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import HomePage from "./pages/HomePage.jsx";
import AllDestinationsPage from "./pages/AllDestinationsPage.jsx";
import DestinationPage from "./pages/DestinationPage.jsx";
import PackageDetailsPage from "./pages/PackageDetailsPage.jsx";

import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import BookingPage from "./pages/BookingPage.jsx";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AllRecommendedTripsPage from "./pages/AllRecommendedTripsPage.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />

      <Routes>
        {/* Public pages */}
        <Route path="/" element={<HomePage />} />
        <Route path="/destinations" element={<AllDestinationsPage />} />
        <Route path="/destination/:id" element={<DestinationPage />} />

        {/* Support both existing tour URL styles */}
        <Route path="/tour/:id" element={<PackageDetailsPage />} />
        <Route path="/tours/:id" element={<PackageDetailsPage />} />

        {/* Authentication */}
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Protected pages */}
        <Route element={<ProtectedRoute />}>
          <Route path="/booking/:id" element={<BookingPage />} />
        </Route>

        <Route
  path="/recommended-trips"
  element={<AllRecommendedTripsPage />}
/>
      </Routes>
    </>
  );
}
