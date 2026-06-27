// Main app routing file.
// This file controls which page is shown and keeps the Broadcast page alive
// while the user switches to the Map page.

import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { lazy, Suspense } from "react";
import BroadcastPage from "./BroadcastPage";
import NavBar from "./NavBar";

// Lazy-load the map page so the heavier map libraries are loaded only when needed.
const MapViewPage = lazy(() => import("./MapViewPage"));

function AppContent() {
  const location = useLocation();

  // The Broadcast page is shown at the home route.
  const isBroadcastPage = location.pathname === "/";

  return (
    <>
      <NavBar />

      {/*
        Keep BroadcastPage mounted instead of destroying it on route change.
        This preserves the entered name, broadcast status, and active location loops
        when the user moves from Broadcast to Map and back.
      */}
      <div style={{ display: isBroadcastPage ? "block" : "none" }}>
        <BroadcastPage />
      </div>

      {/* Suspense is required because MapViewPage is loaded with React.lazy(). */}
      <Suspense fallback={null}>
        <Routes>
          <Route path="/map" element={<MapViewPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
