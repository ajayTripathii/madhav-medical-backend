import { NavLink } from "react-router-dom";
import { Home, Info, Pill, Phone, FileCheck2 } from "lucide-react";
import { telHref } from "../data";

const ITEMS = [
  { to: "/", label: "Home", Icon: Home, end: true },
  { to: "/weekly-stock", label: "Medicines", Icon: Pill },
  { to: "/about", label: "About", Icon: Info },
  { to: "/contact", label: "Contact", Icon: Phone },
  { to: "/legal-documents", label: "Licence", Icon: FileCheck2 },
];

/** Fixed bottom navigation bar (mobile only) — always reachable while scrolling. */
export default function MobileBottomNav() {
  return (
    <nav className="mbottom-nav" aria-label="Bottom navigation">
      {ITEMS.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => `mbn-item${isActive ? " active" : ""}`}
        >
          <Icon size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
      <a
        className="mbn-item mbn-call"
        href={telHref}
        aria-label="Call the store"
      >
        <Phone size={20} />
        <span>Call</span>
      </a>
    </nav>
  );
}
