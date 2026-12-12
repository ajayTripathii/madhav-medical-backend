import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MessageCircle, ShieldCheck, Sparkles, HeartPulse, ChevronLeft, ChevronRight, Quote, Star, BadgeCheck } from "lucide-react";
import SmartImg from "./SmartImg";
import { slides, gallery, testimonials } from "../content";
import { useAutoSlide } from "../hooks";

export const SLIDE_MS = 2000; // every slider advances after exactly 2 seconds

function Dots({ count, active, go, label, progress, paused }) {
  return (
    <div className="slider-dots" role="tablist" aria-label={label}>
      {Array.from({ length: count }).map((_, i) => (
        <button key={i} role="tab" aria-selected={active === i} aria-label={`Go to slide ${i + 1}`}
          className={active === i ? "active" : ""} onClick={() => go(i)}>
          {progress && active === i && <i key={active} style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: paused ? "paused" : "running" }} />}
        </button>
      ))}
    </div>
  );
}

export function HeroSlider() {
  const [paused, setPaused] = useState(false);
  const [active, go] = useAutoSlide(slides.length, SLIDE_MS, paused);
  return (
    <section className="hero" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} aria-roledescription="carousel" aria-label="Featured">
      <div className="hero-pattern" />
      <div className="hero-glow g1" /><div className="hero-glow g2" />
      <div className="container hero-stage">
        {slides.map((s, i) => (
          <div key={s.tag} className={`hero-slide ${active === i ? "active" : ""}`} aria-hidden={active !== i} aria-roledescription="slide">
            <div className="hero-copy">
              <div className="eyebrow light"><span />{s.tag}</div>
              <h1>{s.title}</h1>
              <p className="hero-lead">{s.desc}</p>
              <div className="hero-actions">
                <Link className="btn btn-saffron" to={s.to} tabIndex={active === i ? 0 : -1}>{s.cta}<ArrowRight /></Link>
                <Link className="btn btn-glass" to="/contact" tabIndex={active === i ? 0 : -1}><MessageCircle /> Contact us</Link>
              </div>
              <div className="hero-assurance"><span><ShieldCheck /> Care you can trust</span><span><Sparkles /> Friendly service</span></div>
            </div>
            <div className="hero-visual">
              <div className="hero-arch"><SmartImg src={s.image} alt={s.alt} label={s.pill} eager={i === 0} position="center 15%" /></div>
              <div className="hero-cards">
                <div className="hero-card hc-top"><span><HeartPulse /></span><div><b>{s.pill}</b><small>Here for your everyday health</small></div></div>
                <div className="hero-card hc-bottom"><span><BadgeCheck /></span><div><b>Registered pharmacists</b><small>Guidance you can rely on</small></div></div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="container slider-controls">
        <Dots count={slides.length} active={active} go={go} label="Choose slide" progress paused={paused} />
        <div className="slider-arrows">
          <button onClick={() => go(active - 1)} aria-label="Previous slide"><ChevronLeft /></button>
          <button onClick={() => go(active + 1)} aria-label="Next slide"><ChevronRight /></button>
        </div>
      </div>
    </section>
  );
}

export function GallerySlider() {
  const [paused, setPaused] = useState(false);
  const [active, go] = useAutoSlide(gallery.length, SLIDE_MS, paused);
  return (
    <div className="gallery" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel" aria-label="Store gallery">
      <div className="gallery-track" style={{ transform: `translateX(-${active * 100}%)` }}>
        {gallery.map((g, i) => (
          <figure className="gallery-slide" key={g.title} aria-hidden={active !== i}>
            <SmartImg src={g.img} alt={g.alt} label={g.title} position="center 20%" />
            <figcaption><h3>{g.title}</h3><p>{g.text}</p></figcaption>
          </figure>
        ))}
      </div>
      <button className="g-arrow prev" onClick={() => go(active - 1)} aria-label="Previous photo"><ChevronLeft /></button>
      <button className="g-arrow next" onClick={() => go(active + 1)} aria-label="Next photo"><ChevronRight /></button>
      <Dots count={gallery.length} active={active} go={go} label="Choose photo" />
    </div>
  );
}

export function Testimonials() {
  const [paused, setPaused] = useState(false);
  const [active, go] = useAutoSlide(testimonials.length, SLIDE_MS, paused);
  return (
    <div className="testimonial-slider" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel" aria-label="Customer reviews">
      <div className="testimonial-stack">
        {testimonials.map((t, i) => (
          <div className={`testimonial-card ${active === i ? "active" : ""}`} key={t.name} aria-hidden={active !== i}>
            <Quote className="quote-icon" />
            <div className="stars">{Array.from({ length: t.rating }).map((_, k) => <Star key={k} fill="currentColor" />)}</div>
            <p>“{t.text}”</p>
            <div className="review-person">
              <span>{t.name.split(" ").map((x) => x[0]).join("")}</span>
              <div><b>{t.name}</b><small>{t.city} · Sample testimonial</small></div>
            </div>
          </div>
        ))}
      </div>
      <div className="t-controls">
        <Dots count={testimonials.length} active={active} go={go} label="Choose review" />
        <div className="review-arrows">
          <button onClick={() => go(active - 1)} aria-label="Previous review"><ChevronLeft /></button>
          <button onClick={() => go(active + 1)} aria-label="Next review"><ChevronRight /></button>
        </div>
      </div>
    </div>
  );
}
