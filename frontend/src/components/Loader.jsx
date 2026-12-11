import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { LogoMark } from "./Logo";

const FIRST = 1100;   // first visit: slightly longer branded intro
const NAV = 550;      // route changes: quick, branded transition

/**
 * Branded page loader. It is shown only when the *pathname* changes (and on first load),
 * never for in-page state updates or query-string changes. `loading` is derived during
 * render, so there is no flash of the new page before the overlay appears, and the timer
 * is always cleaned up (also a hard stop guarantees it can never spin forever).
 */
export default function Loader() {
  const { pathname } = useLocation();
  const [donePath, setDonePath] = useState(null);
  const [first, setFirst] = useState(true);
  const loading = donePath !== pathname;

  useEffect(() => {
    const t = setTimeout(() => { setDonePath(pathname); setFirst(false); }, first ? FIRST : NAV);
    return () => clearTimeout(t);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`loader ${loading ? "on" : ""}`} role="status" aria-live="polite" aria-hidden={!loading}>
      <div className="loader-bg" />
      <div className="loader-core">
        <div className="loader-ring" /><div className="loader-ring r2" />
        <div className="loader-glow" />
        <LogoMark size={96} className="loader-logo" />
      </div>
      <div className="loader-word"><b>Madhav</b><span>Medical Store</span></div>
      <div className="loader-bar"><i key={String(loading)} /></div>
      <span className="sr-only">Loading page…</span>
    </div>
  );
}
