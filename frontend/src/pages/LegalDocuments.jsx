import React, { useRef, useEffect, useState } from "react";
import { ShieldCheck, FileCheck2, ReceiptText, Building2, BadgeCheck, ClipboardCheck, CheckCircle2, ArrowRight, X } from "lucide-react";
import { Eyebrow, PageHeading } from "../components/Common";
import SmartImg from "../components/SmartImg";
import { IMG } from "../content";
import { documents } from "../data";
import { useEscape, useLockScroll } from "../hooks";

const icons = [FileCheck2, BadgeCheck, ShieldCheck, ReceiptText, Building2, ClipboardCheck];

function DocModal({ doc, Icon, onClose }) {
  const ref = useRef(null);
  useLockScroll(true);
  useEscape(onClose);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="doc-title" onClick={(e) => e.stopPropagation()}>
        <button ref={ref} className="modal-close" onClick={onClose} aria-label="Close preview"><X /></button>
        <span className="doc-icon"><Icon /></span>
        <Eyebrow>DOCUMENT PREVIEW</Eyebrow>
        <h2 id="doc-title">{doc.title}</h2>
        <p>{doc.detail}</p>
        <div className="modal-detail"><small>REFERENCE NUMBER</small><b>{doc.number}</b><small>STATUS / VALIDITY</small><b>{doc.date}</b></div>
        <p className="disclaimer">This is a sample record, not an official certificate.</p>
        <button className="btn btn-primary" onClick={onClose}>Close preview</button>
      </div>
    </div>
  );
}

export default function LegalDocuments() {
  const [selected, setSelected] = useState(null);
  const idx = selected ? documents.indexOf(selected) : 0;
  return (
    <>
      <PageHeading eyebrow="DOCUMENTS & COMPLIANCE" title={<>Trust begins with <em>transparency.</em></>} text="View the sample documentation layout for store licences and applicable registrations." image={IMG.compliance()} />
      <section className="section legal-section">
        <div className="container">
          <div className="legal-banner" data-reveal>
            <div className="legal-shield"><ShieldCheck /></div>
            <div><h2>Responsible pharmacy practice matters.</h2><p>All store drug licences, pharmacist registrations, and statutory compliance records are maintained transparently.</p></div>
            <div className="legal-banner-photo"><SmartImg src={IMG.pharmacyCounter()} alt="Licensed pharmacy counter" label="Licensed Store" position="center 20%" /></div>
            <span className="sample-label">Verified Records</span>
          </div>
          <div className="document-grid">
            {documents.map((d, i) => {
              const Icon = icons[i];
              return (
                <article className="document-card" key={d.title} data-reveal style={{ "--d": `${i * 70}ms` }}>
                  <div className="doc-top"><span className="doc-icon"><Icon /></span><span className="doc-tag">Sample record</span></div>
                  <h3>{d.title}</h3><p>{d.detail}</p>
                  <div className="doc-number"><small>REFERENCE NUMBER</small><b>{d.number}</b></div>
                  <div className="doc-foot"><span><CheckCircle2 />{d.date}</span><button onClick={() => setSelected(d)}>View details <ArrowRight /></button></div>
                </article>
              );
            })}
          </div>
          <div className="notice-card" data-reveal><ShieldCheck /><div><b>Important before publishing</b><p>All numbers, dates and registrations are fictional placeholders. Do not present them as genuine legal credentials. Upload actual valid documents and confirm details with relevant authorities.</p></div></div>
        </div>
      </section>
      {selected && <DocModal doc={selected} Icon={icons[idx]} onClose={() => setSelected(null)} />}
    </>
  );
}
