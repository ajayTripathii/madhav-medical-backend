import React, { useState } from "react";
import { Phone, Mail, MapPin, Send, MessageCircle, CheckCircle2, ArrowRight, ShieldCheck, ExternalLink } from "lucide-react";
import { Eyebrow, PageHeading } from "../components/Common";
import SmartImg from "../components/SmartImg";
import { IMG } from "../content";
import { store, telHref, waHref, mapsHref } from "../data";

const empty = { name: "", phone: "", email: "", subject: "General Enquiry", message: "" };

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  function submit(e) {
    e.preventDefault();
    setError("");
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, "").slice(-10))) { setError("Please enter a valid 10-digit Indian mobile number."); return; }
    if (form.message.trim().length < 8) { setError("Please enter a little more detail in your message."); return; }
    setSent(true);
  }

  return (
    <>
      <PageHeading eyebrow="CONTACT MADHAV" title={<>We're here when <em>you need us.</em></>} text="A quick question, a stock enquiry or a visit to our store — we'd be happy to help." image={IMG.pharmacyCounter()} />
      <section className="section contact-section">
        <div className="container contact-grid">
          <div className="contact-left" data-reveal>
            <Eyebrow>GET IN TOUCH</Eyebrow>
            <h2>Let's make your<br /><em>next step easier.</em></h2>
            <p>Connect with our team for general store enquiries and product availability.</p>
            <div className="contact-photo">
              <SmartImg src={IMG.consultation()} alt="Pharmacist assisting a customer at Madhav Medical Store" label="Our Medical Team" position="center 15%" />
            </div>
            <div className="contact-list">
              <a href={telHref}><span><Phone /></span><div><small>Call our store</small><b>{store.phone}</b></div></a>
              <a href={`mailto:${store.email}`}><span><Mail /></span><div><small>Email us</small><b>{store.email}</b></div></a>
              <a href={mapsHref} target="_blank" rel="noreferrer"><span><MapPin /></span><div><small>Visit our store</small><b>{store.address}</b></div></a>
            </div>
            <a className="btn btn-wa" href={waHref()} target="_blank" rel="noreferrer"><MessageCircle /> Chat on WhatsApp</a>
          </div>

          <div className="contact-form-card" data-reveal style={{ "--d": "100ms" }}>
            <div className="form-heading"><span><Send /></span><div><h3>Send us a message</h3><p>Fill in the details and we'll be happy to assist.</p></div></div>
            {sent ? (
              <div className="success-state">
                <span><CheckCircle2 /></span>
                <h3>Thank you, {form.name}!</h3>
                <p>Your enquiry has been received. Our pharmacy team will contact you shortly.</p>
                <button className="btn btn-outline" onClick={() => { setSent(false); setForm(empty); }}>Send another message</button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <div className="form-row">
                  <label>Your name *<input required value={form.name} onChange={set("name")} placeholder="Enter your full name" autoComplete="name" /></label>
                  <label>Mobile number *<input required inputMode="numeric" value={form.phone} onChange={set("phone")} placeholder="10-digit mobile number" autoComplete="tel" /></label>
                </div>
                <label>Email address<input type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" autoComplete="email" /></label>
                <label>Enquiry type
                  <select value={form.subject} onChange={set("subject")}>
                    <option>General Enquiry</option><option>Medicine Availability</option><option>Store Timings</option><option>Feedback</option><option>Other</option>
                  </select>
                </label>
                <label>Your message *<textarea required rows="4" value={form.message} onChange={set("message")} placeholder="How can we help you?" /></label>
                {error && <p className="form-error" role="alert">{error}</p>}
                <button className="btn btn-primary submit-btn">Send enquiry <ArrowRight /></button>
                <small className="form-privacy"><ShieldCheck /> Please don't share sensitive medical information in this form.</small>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="map-section">
        <div className="container map-card" data-reveal>
          <div className="map-info">
            <Eyebrow>FIND OUR STORE</Eyebrow>
            <h2>Come say <em>hello.</em></h2>
            <p>{store.address}</p>
            <a className="btn btn-primary" href={mapsHref} target="_blank" rel="noreferrer">Get directions <ExternalLink /></a>
            <small className="disclaimer">Illustrative location only. Replace with the actual store map pin.</small>
          </div>
          <div className="map-visual">
            <div className="map-pin"><MapPin fill="currentColor" /></div>
            <div className="map-label"><b>Madhav Medical Store</b><small>Gomti Nagar, Lucknow</small></div>
            <span className="map-road road-one" /><span className="map-road road-two" /><span className="map-road road-three" />
            <iframe title="Map of Gomti Nagar, Lucknow" loading="eager" allowFullScreen referrerPolicy="no-referrer-when-downgrade"
              src="https://maps.google.com/maps?q=Gomti+Nagar+Lucknow+Uttar+Pradesh&t=&z=15&ie=UTF8&iwloc=&output=embed" />
          </div>
        </div>
      </section>
    </>
  );
}
