import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Pill, Leaf, Thermometer, ShieldCheck, Wind, Flame, Droplets, Package } from "lucide-react";
import SmartImg from "./SmartImg";

export const catIcon = (c) => ({
  "Pain Relief": Flame, Vitamins: Leaf, "Allergy Care": Wind, "Health Care": Thermometer,
  "Digestive Care": Droplets, "First Aid": ShieldCheck, "Cough & Cold": Wind
}[c] || Pill);

export function Eyebrow({ children, light }) {
  return <div className={`eyebrow ${light ? "light" : ""}`}><span />{children}</div>;
}

export function PageHeading({ eyebrow, title, text, image }) {
  return (
    <section className="page-heading">
      {image && <SmartImg className="ph-bg" src={image} alt="" label="" eager />}
      <div className="ph-shade" />
      <div className="container ph-inner">
        <Eyebrow light>{eyebrow}</Eyebrow>
        <h1>{title}</h1>
        <p>{text}</p>
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14} /><span>{eyebrow}</span></nav>
      </div>
    </section>
  );
}

export const StockBadge = ({ stock }) => (
  <span className={`status ${stock === "In Stock" ? "in" : stock === "Low Stock" ? "low" : "out"}`}>{stock}</span>
);
export { Package };
