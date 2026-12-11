import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Package, Activity, ArrowUpRight } from "lucide-react";
import { PageHeading, StockBadge } from "../components/Common";
import SmartImg from "../components/SmartImg";
import { IMG } from "../content";
import { medicines, stockCategories, waHref } from "../data";

const ALL = "All Categories";

export default function WeeklyStock() {
  const [params, setParams] = useSearchParams();
  const fromUrl = params.get("category");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(stockCategories.includes(fromUrl) ? fromUrl : ALL);
  const [availability, setAvailability] = useState("All");
  const cats = [ALL, ...stockCategories];

  // Keep the filter in sync with links such as /weekly-stock?category=Vitamins (navbar dropdown, footer, home cards).
  useEffect(() => { setCategory(stockCategories.includes(fromUrl) ? fromUrl : ALL); }, [fromUrl]);
  const pickCategory = (c) => {
    setCategory(c);
    setParams(c === ALL ? {} : { category: c }, { replace: true });
  };

  const filtered = useMemo(() => medicines.filter((m) =>
    (m.name.toLowerCase().includes(query.toLowerCase()) || m.category.toLowerCase().includes(query.toLowerCase())) &&
    (category === ALL || m.category === category) &&
    (availability === "All" || m.stock === availability)
  ), [query, category, availability]);

  const clear = () => { setQuery(""); pickCategory(ALL); setAvailability("All"); };

  return (
    <>
      <PageHeading eyebrow="WEEKLY STOCK UPDATE" title={<>Weekly <em>Medicine Stock.</em></>} text="Search our available products and contact the store to confirm availability." image={IMG.shelves()} />
      <section id="stock-directory" className="section stock-section">
        <div className="container">
          <div className="chip-row" role="group" aria-label="Filter by category">
            {cats.map((c) => <button key={c} className={category === c ? "active" : ""} onClick={() => pickCategory(c)}>{c}</button>)}
          </div>

          <div className="stock-toolbar">
            <div className="search-box"><Search /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search medicine or category..." aria-label="Search medicines" /></div>
            <select value={category} onChange={(e) => pickCategory(e.target.value)} aria-label="Category">{cats.map((c) => <option key={c}>{c}</option>)}</select>
            <select value={availability} onChange={(e) => setAvailability(e.target.value)} aria-label="Availability">
              <option value="All">All availability</option><option>In Stock</option><option>Low Stock</option><option>Out of Stock</option>
            </select>
          </div>

          <div className="stock-summary"><span><Package /> Showing <b>{filtered.length}</b> of {medicines.length} medicines &amp; products</span><span><Activity /> Weekly pharmacy catalogue</span></div>

          <div className="stock-card-grid">
            {filtered.map((m) => (
              <article className="stock-product" key={m.name}>
                <div className="stock-product-photo">
                  <SmartImg src={m.image} alt={m.name} label={m.name} fit="cover" />
                  <span className="stock-cat-tag">{m.category}</span>
                </div>
                <div className="stock-product-info">
                  <h3>{m.name}</h3><p>{m.pack}</p>
                  <div className="stock-product-meta"><b>{m.price}</b><StockBadge stock={m.stock} /></div>
                  <a href={waHref(`Hello, I would like to enquire about ${m.name}.`)} target="_blank" rel="noreferrer" className="stock-enquire">Enquire on WhatsApp <ArrowUpRight /></a>
                </div>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="empty-state"><Search /><h3>No matching products found</h3><p>Try another search term or clear the filters.</p><button className="btn btn-outline" onClick={clear}>Clear filters</button></div>
          )}

          <div className="notice-card"><Activity /><div><b>Medicine information notice</b><p>Stock and prices are sample values and do not confirm real-time availability. Medicines should be used only as advised by a qualified healthcare professional. Prescription medicines require a valid prescription where applicable.</p></div></div>
        </div>
      </section>
    </>
  );
}
