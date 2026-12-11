import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck, Stethoscope, Package, HeartPulse, ArrowRight, ArrowUpRight, CheckCircle2, BadgeCheck,
  Plus, Minus, Phone, MapPin, MessageCircle, FileCheck2
} from "lucide-react";
import { HeroSlider, GallerySlider, Testimonials } from "../components/Sliders";
import SmartImg from "../components/SmartImg";
import { Eyebrow, StockBadge } from "../components/Common";
import { stockLink } from "../components/Header";
import { categories, faqs, IMG } from "../content";
import { medicines, documents, store, telHref, waHref, mapsHref } from "../data";

function TrustStrip() {
  const items = [
    [ShieldCheck, "Quality first", "Carefully sourced essentials"],
    [Stethoscope, "Expert support", "Helpful pharmacy team"],
    [Package, "Stock assistance", "Check before you visit"],
    [HeartPulse, "Customer care", "People come first"]
  ];
  return (
    <div className="trust-strip"><div className="container trust-items">
      {items.map(([Icon, t, s], i) => (
        <div key={t} data-reveal style={{ "--d": `${i * 70}ms` }}><span className="ti-icon"><Icon /></span><span><b>{t}</b><small>{s}</small></span></div>
      ))}
    </div></div>
  );
}

function VisitSection() {
  return (
    <section className="section visit-section">
      <div className="container visit-grid">
        <div className="visit-card" data-reveal>
          <Eyebrow>VISIT OUR PHARMACY</Eyebrow>
          <h2>Trusted medicines &amp; <em>doctor care nearby.</em></h2>
          <p className="visit-desc">Walk in for genuine medicines, doctor-recommended healthcare essentials, and clear pharmacist guidance at our Gomti Nagar store.</p>
          <ul className="check-list visit-points">
            <li><CheckCircle2 /> 100% genuine &amp; temperature-stored medicines</li>
            <li><CheckCircle2 /> Licensed pharmacist &amp; doctor support</li>
            <li><CheckCircle2 /> Quick stock confirmation via Call or WhatsApp</li>
          </ul>
          <div className="visit-actions">
            <a className="btn btn-primary" href={telHref}><Phone /> Call store</a>
            <a className="btn btn-wa" href={waHref("Hello, I would like to enquire about a medicine.")} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp</a>
            <a className="btn btn-outline" href={mapsHref} target="_blank" rel="noreferrer"><MapPin /> Directions</a>
          </div>
        </div>
        <div className="visit-side" data-reveal style={{ "--d": "120ms" }}>
          <div className="visit-photo">
            <SmartImg src={IMG.shelves()} alt="Organised medicine shelves at Madhav Medical Store" label="Madhav Medical Store" position="center center" />
            <div className="visit-photo-card"><MapPin /><span><b>Gomti Nagar, Lucknow</b><small>{store.address}</small></span></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LicenseSection() {
  return (
    <section className="section license-section">
      <div className="container">
        <div className="section-head split" data-reveal>
          <div>
            <Eyebrow>LICENCES & COMPLIANCE</Eyebrow>
            <h2>Certified, licensed & <em>transparent.</em></h2>
            <p>Every medicine is dispensed under valid state drug licences and qualified pharmacist supervision.</p>
          </div>
          <Link className="text-link" to="/legal-documents">View all documents <ArrowRight /></Link>
        </div>
        <div className="license-grid">
          {documents.slice(0, 4).map((d, i) => (
            <article className="license-card" key={d.title} data-reveal style={{ "--d": `${i * 70}ms` }}>
              <div className="license-head">
                <span className="license-icon"><FileCheck2 size={20} /></span>
                <span className="license-verified"><CheckCircle2 size={13} /> Verified</span>
              </div>
              <h3>{d.title}</h3>
              <p className="license-no">{d.number}</p>
              <small>{d.date}</small>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const [faq, setFaq] = useState(0);
  return (
    <>
      <HeroSlider />
      <TrustStrip />

      <section className="section category-section">
        <div className="container">
          <div className="section-head split" data-reveal>
            <div><Eyebrow>EXPLORE OUR RANGE</Eyebrow><h2>Shop by <em>health category.</em></h2><p>Everyday essentials for different needs and every stage of life.</p></div>
            <Link className="text-link" to="/weekly-stock">Browse stock <ArrowRight /></Link>
          </div>
          <div className="category-grid">
            {categories.map(({ name, sub, icon: Icon, img, cat }, i) => (
              <Link to={stockLink(cat)} className="category-card" key={name} data-reveal style={{ "--d": `${(i % 3) * 80}ms` }}>
                <SmartImg src={img} alt={name} label={name} />
                <span className="category-shade" />
                <span className="category-icon"><Icon /></span>
                <div className="category-text"><div><h3>{name}</h3><p>{sub}</p></div><span className="circle-arrow"><ArrowUpRight /></span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <VisitSection />

      <section className="promo-section">
        <div className="container promo-grid">
          <div className="promo-copy" data-reveal>
            <Eyebrow light>A HEALTHIER EVERYDAY</Eyebrow>
            <h2>Little things that make<br /><em>a big difference.</em></h2>
            <p>From your everyday essentials to simple wellness products, discover a thoughtful range for your family's daily needs.</p>
            <Link className="btn btn-white" to="/weekly-stock">Explore weekly stock <ArrowRight /></Link>
            <div className="promo-mini"><span><CheckCircle2 /> Helpful team</span><span><CheckCircle2 /> Local support</span><span><CheckCircle2 /> Clear information</span></div>
          </div>
          <div className="promo-photos" data-reveal style={{ "--d": "120ms" }}>
            <div className="promo-main"><SmartImg src={IMG.essentials()} alt="Daily healthcare essentials at Madhav Medical Store" label="Healthcare essentials" position="center center" /></div>
            <div className="promo-small"><SmartImg src={IMG.doctorMale()} alt="Healthcare professional" label="Healthcare" position="center 15%" /></div>
            <div className="promo-note"><HeartPulse /><b>Care close to home</b><small>With a human touch</small></div>
          </div>
        </div>
      </section>

      <section className="section featured-section">
        <div className="container">
          <div className="section-head split" data-reveal>
            <div><Eyebrow>POPULAR PICKS</Eyebrow><h2>Everyday health <em>essentials.</em></h2><p>Explore a few sample products from our weekly list.</p></div>
            <Link className="text-link" to="/weekly-stock">View all products <ArrowRight /></Link>
          </div>
          <div className="product-grid">
            {medicines.slice(0, 4).map((m, i) => (
              <article className="product-card" key={m.name} data-reveal style={{ "--d": `${i * 70}ms` }}>
                <div className="product-photo">
                  <SmartImg src={m.image} alt={m.name} label={m.name} fit="cover" />
                  <span className="product-ribbon">{i === 0 ? "Popular" : i === 1 ? "Wellness" : "Daily care"}</span>
                  <small className="product-cat-pill">{m.category}</small>
                </div>
                <div className="product-info">
                  <h3>{m.name}</h3><p>{m.pack}</p>
                  <div className="product-bottom"><b>{m.price}</b><Link to={stockLink(m.category)} aria-label={`View ${m.name}`}><ArrowUpRight /></Link></div>
                  <StockBadge stock={m.stock} />
                </div>
              </article>
            ))}
          </div>
          <p className="disclaimer">Prices and stock are updated regularly; please confirm current availability with our pharmacist before visiting.</p>
        </div>
      </section>

      <section className="section gallery-section">
        <div className="container">
          <div className="section-head centered" data-reveal><Eyebrow>INSIDE MADHAV</Eyebrow><h2>A pharmacy that feels <em>welcoming.</em></h2></div>
          <GallerySlider />
        </div>
      </section>

      <LicenseSection />

      <section className="section team-teaser">
        <div className="container team-teaser-grid">
          <div className="teaser-photo" data-reveal>
            <SmartImg src={IMG.doctorFemale()} alt="Indian woman healthcare professional" label="Our pharmacy team" position="center 15%" />
            <div className="teaser-badge"><BadgeCheck /><span><b>Here to help</b><small>Meet our pharmacy team</small></span></div>
          </div>
          <div className="teaser-copy" data-reveal style={{ "--d": "100ms" }}>
            <Eyebrow>PEOPLE WHO CARE</Eyebrow>
            <h2>Good advice starts<br />with <em>a good conversation.</em></h2>
            <p>Our pharmacy team is committed to courteous service, clear information and helping you check everyday healthcare essentials.</p>
            <ul className="check-list">
              <li><CheckCircle2 /> Friendly, approachable assistance</li>
              <li><CheckCircle2 /> Responsible pharmacy practices</li>
              <li><CheckCircle2 /> Respectful customer service</li>
            </ul>
            <Link className="btn btn-primary" to="/about">Get to know us <ArrowRight /></Link>
          </div>
        </div>
      </section>

      <section className="testimonial-section">
        <div className="container testimonial-layout">
          <div data-reveal>
            <Eyebrow light>KIND WORDS</Eyebrow>
            <h2>Good care is<br /><em>remembered.</em></h2>
            <p>Here's how a welcoming pharmacy experience can feel.</p>
          </div>
          <Testimonials />
        </div>
      </section>

      <section className="section faq-section">
        <div className="container faq-layout">
          <div data-reveal>
            <Eyebrow>NEED TO KNOW</Eyebrow>
            <h2>Questions? We've got <em>you covered.</em></h2>
            <p>Some quick answers to common store enquiries.</p>
            <div className="faq-photo">
              <SmartImg src={IMG.compliance()} alt="Licensed pharmacy desk and care" label="Licensed Pharmacy" position="center center" />
            </div>
            <Link className="text-link" to="/contact">Still have a question? Contact us <ArrowRight /></Link>
          </div>
          <div className="faq-list" data-reveal style={{ "--d": "100ms" }}>
            {faqs.map(([q, a], i) => (
              <div className={`faq-item ${faq === i ? "expanded" : ""}`} key={q}>
                <button onClick={() => setFaq(faq === i ? -1 : i)} aria-expanded={faq === i}><b>{q}</b><span>{faq === i ? <Minus /> : <Plus />}</span></button>
                <div className="faq-body"><p>{a}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container" data-reveal>
          <div className="cta-card">
            <div className="cta-copy">
              <Eyebrow light>MADHAV MEDICAL STORE</Eyebrow>
              <h2>Need medicines or <em>quick stock assistance?</em></h2>
              <p>Speak directly with our licensed pharmacists for medicine availability, timings, or directions.</p>
            </div>
            <div className="cta-actions">
              <a className="btn btn-saffron" href={telHref}><Phone /> Call our store</a>
              <a className="btn btn-glass" href={waHref("Hello, I would like to enquire about a medicine.")} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
