import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Phone, Mail, MapPin, Facebook, Instagram, Youtube, MessageCircle, ChevronRight, ArrowUpRight, Clock, ShieldCheck, FileCheck2, Code2
} from "lucide-react";
import { Brand } from "./Logo";
import { StatusPill } from "./StoreStatus";
import { nav, stockLink } from "./Header";
import { store, telHref, waHref, mapsHref, stockCategories } from "../data";

export default function Footer() {
  const { pathname } = useLocation();
  return (
    <footer className="footer">
      {pathname !== "/" && (
        <div className="footer-cta">
          <div className="container footer-cta-inner">
            <div>
              <h3>Need a medicine or doctor-recommended health product?</h3>
              <p>Call or WhatsApp our licensed pharmacists to check stock availability before visiting.</p>
            </div>
            <div className="footer-cta-actions">
              <a className="btn btn-saffron" href={telHref}><Phone /> Call now</a>
              <a className="btn btn-glass" href={waHref("Hello, I would like to enquire about a medicine.")} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp</a>
            </div>
          </div>
        </div>
      )}

      <div className="container footer-grid">
        <div className="footer-brand">
          <Brand light />
          <p>Your trusted neighbourhood pharmacy for genuine medicines, doctor-guided healthcare essentials, and responsible dispensing.</p>
          <div className="footer-license-box">
            <div><ShieldCheck size={15} /> <span><b>Drug Licence:</b> {store.dlNumber}</span></div>
            <div><FileCheck2 size={15} /> <span><b>Pharmacist Reg:</b> {store.pharmacistReg}</span></div>
          </div>
          <div className="socials">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook /></a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram /></a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube"><Youtube /></a>
            <a href={waHref()} target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle /></a>
          </div>
        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          {nav.map(([to, label]) => <Link key={to} to={to}><ChevronRight />{label}</Link>)}
        </div>

        <div className="footer-col">
          <h4>Medicines & Care</h4>
          {stockCategories.map((c) => <Link key={c} to={stockLink(c)}><ChevronRight />{c}</Link>)}
        </div>

        <div className="footer-col footer-contact">
          <h4>Contact & Timings</h4>
          <a href={mapsHref} target="_blank" rel="noreferrer"><MapPin /><span>{store.address}<ArrowUpRight className="inline-arrow" /></span></a>
          <a href={telHref}><Phone /><span>{store.phone}</span></a>
          <a href={`mailto:${store.email}`}><Mail /><span>{store.email}</span></a>
          <div className="footer-hours-box">
            <StatusPill variant="footer" showDetail />
            <div className="footer-hours-meta">
              <span><Clock size={14} /> {store.hours}</span>
              <span>{store.sunday}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container footer-map-strip">
        <div className="footer-map-box">
          <div className="footer-map-live">
            <span className="live-dot" aria-hidden="true" />
            <span>Live Map · Madhav Medical Store, Gomti Nagar</span>
          </div>
          <iframe
            title="Madhav Medical Store Live Location Map"
            loading="eager"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src="https://maps.google.com/maps?q=Gomti+Nagar+Lucknow+Uttar+Pradesh&t=&z=15&ie=UTF8&iwloc=&output=embed"
          />
          <a href={mapsHref} target="_blank" rel="noreferrer" className="footer-map-link">
            <MapPin size={13} /> Open in Google Maps <ArrowUpRight size={13} />
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <div className="fb-copy">
            <span>© {new Date().getFullYear()} <b>Madhav Medical Store</b>. All rights reserved.</span>
            <span className="fb-sep">·</span>
            <Link to="/legal-documents">Licences & Legal</Link>
            <span className="fb-sep">·</span>
            <Link to="/contact">Contact</Link>
          </div>

          <a
            href="https://axsemsoftwares.com"
            target="_blank"
            rel="noreferrer"
            className="axsem-badge"
            aria-label="Designed and Developed by Axsem Softwares Pvt. Ltd."
          >
            <span className="axsem-icon"><Code2 size={15} /></span>
            <span className="axsem-text">
              <small>DESIGNED & DEVELOPED BY</small>
              <b>AXSEM SOFTWARES PVT. LTD.</b>
            </span>
            <span className="axsem-arrow"><ArrowUpRight size={14} /></span>
          </a>
        </div>
      </div>
    </footer>
  );
}
