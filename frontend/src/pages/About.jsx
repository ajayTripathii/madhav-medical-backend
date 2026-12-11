import React from "react";
import {
  HeartPulse,
  BadgeCheck,
  Award,
  ClipboardCheck,
  ShieldCheck,
  Users,
} from "lucide-react";
import SmartImg from "../components/SmartImg";
import { Eyebrow, PageHeading } from "../components/Common";
import { IMG } from "../content";
import { pharmacists } from "../data";

export default function About() {
  return (
    <>
      <PageHeading
        eyebrow="ABOUT MADHAV"
        title={
          <>
            Care that's personal.
            <br />
            <em>Trust that's earned.</em>
          </>
        }
        text="Meet the people and principles behind Madhav Medical Store."
        image={IMG.shelves()}
      />
      <section className="section about-intro">
        <div className="container about-grid">
          <div className="about-photo" data-reveal>
            <SmartImg
              src={IMG.doctorTeam()}
              alt="Indian healthcare professionals"
              label="Our story"
              position="center 15%"
            />
            <div className="experience-card">
              <HeartPulse />
              <b>People first</b>
              <strong>Always</strong>
              <small>Our promise to the community</small>
            </div>
          </div>
          <div className="about-copy" data-reveal style={{ "--d": "100ms" }}>
            <Eyebrow>OUR STORY</Eyebrow>
            <h2>
              A neighbourhood pharmacy with <em>a caring heart.</em>
            </h2>
            <p>
              Madhav Medical Store is built around a simple idea: a pharmacy
              should be welcoming, dependable and easy to approach. We want
              every customer to feel heard, respected and supported.
            </p>
            <p>
              Our team focuses on responsible pharmacy service, clear
              communication and helping customers check the availability of
              everyday healthcare essentials.
            </p>
            <div className="stats-row">
              <div>
                <b>3</b>
                <small>Sample team profiles</small>
              </div>
              <div>
                <b>7 days</b>
                <small>Open every week</small>
              </div>
              <div>
                <b>100%</b>
                <small>Care-led approach</small>
              </div>
            </div>
            <small className="disclaimer">
              Illustrative website content. Replace all sample claims with
              verified business information.
            </small>
          </div>
        </div>
      </section>

      <section className="section team-section">
        <div className="container">
          <div className="section-head centered" data-reveal>
            <Eyebrow>MEET OUR TEAM</Eyebrow>
            <h2>
              People behind <em>the care.</em>
            </h2>
            <p>
              Sample pharmacist profiles for the Madhav Medical Store website.
            </p>
          </div>
          <div className="team-grid">
            {pharmacists.map((p, i) => (
              <article
                className="team-card"
                key={p.name}
                data-reveal
                style={{ "--d": `${i * 90}ms` }}
              >
                <div className="team-image">
                  <SmartImg
                    src={p.image}
                    alt={`${p.name}, ${p.role}`}
                    label={p.name}
                    position="center 20%"
                  />
                  <span>
                    <BadgeCheck /> Pharmacy team
                  </span>
                </div>
                <div className="team-info">
                  <h3>{p.name}</h3>
                  <p>{p.degree}</p>
                  <b>{p.role}</b>
                  <div className="team-meta">
                    <span>
                      <Award />
                      {p.exp} experience
                    </span>
                    <span>
                      <ClipboardCheck />
                      {p.reg}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="disclaimer centered-note">
            Names, qualifications, registration numbers and photos are
            illustrative placeholders. Replace with verified staff details and
            approved photographs before launch.
          </p>
        </div>
      </section>

      <section className="values-section">
        <div className="container values-grid">
          <div data-reveal>
            <Eyebrow light>OUR VALUES</Eyebrow>
            <h2>
              Care, clarity
              <br />
              <em>and confidence.</em>
            </h2>
          </div>
          <div className="value-item" data-reveal style={{ "--d": "60ms" }}>
            <ShieldCheck />
            <h3>Trust</h3>
            <p>Transparency and responsible service guide our work.</p>
          </div>
          <div className="value-item" data-reveal style={{ "--d": "120ms" }}>
            <Users />
            <h3>Respect</h3>
            <p>Every customer deserves time, patience and dignity.</p>
          </div>
          <div className="value-item" data-reveal style={{ "--d": "180ms" }}>
            <HeartPulse />
            <h3>Wellbeing</h3>
            <p>Your health and safety remain at the heart of our service.</p>
          </div>
        </div>
      </section>
    </>
  );
}
