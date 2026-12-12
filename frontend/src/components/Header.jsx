import React, { useEffect, useRef, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import {
  Menu, X, Phone, PhoneCall, Mail, Home, Info, FileCheck2, Package, MessageCircle, ChevronDown, ArrowRight, ShieldCheck
} from "lucide-react";
import { Brand } from "./Logo";
import { StatusPill } from "./StoreStatus";
import { store, telHref, waHref, stockCategories } from "../data";
import { useEscape, useLockScroll } from "../hooks";

export const nav = [
  ["/", "Home", Home],
  ["/about", "About Us", Info],
  ["/legal-documents", "Legal Documents", FileCheck2],
  ["/weekly-stock", "Weekly Stock", Package],
  ["/contact", "Contact", MessageCircle]
];

export const stockLink = (cat) => `/weekly-stock?category=${encodeURIComponent(cat)}`;

export default function Header() {
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const ddRef = useRef(null);
  const lastY = useRef(0);
  useLockScroll(open);
  useEscape(() => { setOpen(false); setDd(false); }, open || dd);

  useEffect(() => { setOpen(false); setDd(false); }, [pathname]);

  useEffect(() => {
    const fn = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // Hide header when scrolling down past 80px; show when scrolling up
      if (y > 80) {
        setHidden(y > lastY.current);
      } else {
        setHidden(false);
      }
      lastY.current = y;
    };
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    if (!dd) return;
    const fn = (e) => { if (ddRef.current && !ddRef.current.contains(e.target)) setDd(false); };
    document.addEventListener("pointerdown", fn);
    return () => document.removeEventListener("pointerdown", fn);
  }, [dd]);

  return (
    <>
      <div className="topbar">
        <div className="container topbar-inner">
          <div className="top-points">
            <span className="top-license"><FileCheck2 /> Licence No: <b>{store.dlNumber}</b></span>
            <StatusPill variant="top" showDetail />
            <span className="tp-hide"><ShieldCheck /> Trusted local pharmacy</span>
          </div>
          <div className="top-links">
            <a href={`mailto:${store.email}`} className="tp-hide"><Mail />{store.email}</a>
            <a href={telHref}><Phone />{store.phone}</a>
          </div>
        </div>
      </div>

      <header className={`header ${scrolled ? "scrolled" : ""} ${hidden ? "nav-hidden" : ""}`}>
        <div className="container nav-wrap">
          {/* Hamburger — LEFT of logo, visible on mobile */}
          <button className="mobile-toggle" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><Menu /></button>
          <Brand />
          <nav className="nav-links" aria-label="Primary">
            {nav.map(([to, label]) =>
              to === "/weekly-stock" ? (
                <div key={to} ref={ddRef} className={`nav-dd ${dd ? "open" : ""}`} onMouseEnter={() => setDd(true)} onMouseLeave={() => setDd(false)}>
                  <NavLink to={to} end>{label}</NavLink>
                  <button type="button" className="dd-toggle" aria-label="Browse stock categories" aria-expanded={dd} onClick={() => setDd((v) => !v)}><ChevronDown /></button>
                  <div className="dd-menu" role="menu">
                    <Link to={to} role="menuitem" className="dd-all"><Package /> All products <ArrowRight /></Link>
                    {stockCategories.map((c) => <Link key={c} to={stockLink(c)} role="menuitem">{c}</Link>)}
                  </div>
                </div>
              ) : (
                <NavLink key={to} to={to} end={to === "/"}>{label}</NavLink>
              )
            )}
          </nav>
          <div className="nav-actions">
            <StatusPill variant="nav" />
            <a className="nav-call" href={telHref} aria-label={`Call ${store.phone}`}>
              <span className="nav-call-icon"><PhoneCall size={15} /></span>
              <span className="nav-call-text">
                <small>24×7 Support</small>
                <b>Call Store</b>
              </span>
            </a>
          </div>
        </div>
        {/* Mobile quick-nav strip — shown below header on mobile */}
        <nav className="mobile-top-nav" aria-label="Quick navigation">
          {nav.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === "/"}><Icon size={14} /><span>{label}</span></NavLink>
          ))}
        </nav>
      </header>

      <div className={`drawer-backdrop ${open ? "on" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? "on" : ""}`} aria-hidden={!open} aria-label="Mobile menu">
        <div className="drawer-head">
          <Brand onClick={() => setOpen(false)} />
          <button className="drawer-close" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
        </div>
        <StatusPill variant="drawer" showDetail className="drawer-status" />
        <nav className="drawer-links">
          {nav.map(([to, label, Icon], i) => (
            <NavLink key={to} to={to} end={to === "/"} style={{ "--i": i }} tabIndex={open ? 0 : -1}><Icon /><span>{label}</span><ArrowRight /></NavLink>
          ))}
        </nav>
        <div className="drawer-chips">
          {stockCategories.slice(0, 6).map((c) => <Link key={c} to={stockLink(c)} tabIndex={open ? 0 : -1}>{c}</Link>)}
        </div>
        <div className="drawer-cta">
          <a className="btn btn-primary" href={telHref}><Phone /> Call store</a>
          <a className="btn btn-wa" href={waHref()} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp</a>
        </div>
      </aside>
    </>
  );
}
