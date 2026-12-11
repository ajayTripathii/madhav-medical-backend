import React, { useId } from "react";
import { Link } from "react-router-dom";

/** Madhav mark: a protective shield holding a capsule-cross (pharmacy + care). */
export function LogoMark({ size = 48, className = "" }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={`logo-mark ${className}`} width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Madhav Medical Store logo">
      <defs>
        <linearGradient id={`g${id}`} x1="8" y1="3" x2="56" y2="61" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1FD39A" /><stop offset=".55" stopColor="#0B9A6F" /><stop offset="1" stopColor="#055C44" />
        </linearGradient>
        <linearGradient id={`s${id}`} x1="26" y1="32" x2="38" y2="49" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFB347" /><stop offset="1" stopColor="#FF7A1A" />
        </linearGradient>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".38" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M32 2.5 56.5 10.5V30c0 15.2-10.2 26.6-24.5 31.5C17.700 56.600 7.500 45.200 7.500 30V10.500Z" fill={`url(#g${id})`} />
      <path d="M32 2.5 56.5 10.5V30c0 2-.2 3.900-.5 5.700C46 28 40 24 32 24 24 24 18 28 8 35.700 7.700 33.900 7.500 32 7.500 30V10.500Z" fill={`url(#h${id})`} />
      <path d="M32 6.200 53 13v17c0 13.200-8.800 23.300-21 27.800C19.800 53.300 11 43.200 11 30V13Z" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1.200" />
      <rect x="14.500" y="26" width="35" height="12" rx="6" fill="#fff" />
      <rect x="26" y="14.500" width="12" height="35" rx="6" fill="#fff" />
      <path d="M26 32h12v11a6 6 0 0 1-12 0Z" fill={`url(#s${id})`} />
      <path d="M26 32h12" stroke="#0B9A6F" strokeOpacity=".35" strokeWidth="1" />
    </svg>
  );
}

export function Brand({ light = false, onClick }) {
  return (
    <Link to="/" className={`brand ${light ? "brand-light" : ""}`} onClick={onClick} aria-label="Madhav Medical Store – home">
      <LogoMark size={44} />
      <span className="brand-text">
        <span className="brand-title">
          <b>Madhav</b> <span className="brand-accent">Medical Store</span>
        </span>
        <small className="brand-sub">Licensed Pharmacy · Healthcare</small>
      </span>
    </Link>
  );
}
