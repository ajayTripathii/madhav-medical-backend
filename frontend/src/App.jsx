import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { Phone } from "lucide-react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import MobileBottomNav from "./components/MobileBottomNav";
import Loader from "./components/Loader";
import { StoreStatusProvider } from "./components/StoreStatus";
import Home from "./pages/Home";
import About from "./pages/About";
import LegalDocuments from "./pages/LegalDocuments";
import WeeklyStock from "./pages/WeeklyStock";
import Contact from "./pages/Contact";
import { telHref, waHref } from "./data";

/** Jump to top on page change and reveal [data-reveal] blocks as they scroll into view. */
function PageEffects() {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) { target.scrollIntoView({ behavior: "smooth", block: "start" }); }
    } else if (pathname === "/weekly-stock" && search.includes("category=")) {
      const dir = document.getElementById("stock-directory");
      if (dir) { dir.scrollIntoView({ behavior: "smooth", block: "start" }); }
    } else if (pathname !== "/") {
      const mainEl = document.getElementById("main");
      if (mainEl) { mainEl.scrollIntoView({ behavior: "auto", block: "start" }); }
      else { window.scrollTo({ top: 0, behavior: "auto" }); }
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    const els = [...document.querySelectorAll("[data-reveal]")];
    if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
    els.forEach((el) => io.observe(el));
    const failsafe = setTimeout(() => els.forEach((el) => el.classList.add("in")), 4000);
    return () => { io.disconnect(); clearTimeout(failsafe); };
  }, [pathname, search, hash]);
  return null;
}

export default function App() {
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 220);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <StoreStatusProvider>
      <Loader />
      <PageEffects />
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/legal-documents" element={<LegalDocuments />} />
          <Route path="/weekly-stock" element={<WeeklyStock />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<div className="not-found"><h1>Page not found</h1><p>The page you are looking for does not exist.</p><Link className="btn btn-primary" to="/">Back to Home</Link></div>} />
        </Routes>
      </main>
      <Footer />
      <MobileBottomNav />
      <div className="floating-dock" aria-label="Quick actions">
        <button
          type="button"
          className={`fd-btn fd-top ${showTop ? "show" : ""}`}
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
            document.documentElement.scrollTop = 0;
          }}
          aria-label="Scroll to top"
          aria-hidden={!showTop}
          tabIndex={showTop ? 0 : -1}
          title="Back to top"
        >
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="goldSilverGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#B45309" />
                <stop offset="45%" stopColor="#D97706" />
                <stop offset="75%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#92400E" />
              </linearGradient>
              <linearGradient id="goldSilverHover" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0B9A6F" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
            </defs>
            <path d="M12 19V5M5 12l7-7 7 7" stroke="url(#goldSilverGrad)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className="arrow-stroke" />
          </svg>
        </button>
        <a
          className="fd-btn fd-call"
          href={telHref}
          aria-label="Call store"
          title="Call Madhav Medical Store"
        >
          <Phone size={16} />
        </a>
        <a
          className="fd-btn fd-wa"
          href={waHref("Hello, I would like to enquire about a medicine.")}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          title="WhatsApp"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.01c-.25.7-1.44 1.34-1.99 1.42-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5.01-4.37-5.16-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38.2 0 .4 0 .58.01.19.01.44-.07.69.53.25.6.85 2.08.92 2.23.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.78 1.29 1.68 2.09 1.16 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.68-.15.28.1 1.77.83 2.07.98.3.15.5.23.58.35.08.13.08.73-.17 1.43z" />
          </svg>
        </a>
      </div>
    </StoreStatusProvider>
  );
}
