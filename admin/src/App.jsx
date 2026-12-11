import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import AdminLogin from "./pages/AdminLogin";
import AdminQRDashboard from "./pages/AdminQRDashboard";
import AdminLayout from "./components/AdminLayout";

/** Scroll to top whenever the route changes. */
function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

export default function App() {
  const [booted, setBooted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setBooted(true), 300);
    return () => clearTimeout(t);
  }, []);
  if (!booted) return null;

  return (
    <>
      <ScrollTop />
      <Routes>
        {/* Login screen renders on its own, without the sidebar shell. */}
        <Route path="/login" element={<AdminLogin />} />
        {/* Dashboard pages share the sidebar + topbar shell. */}
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<AdminQRDashboard />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}
