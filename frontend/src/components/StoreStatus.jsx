import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Clock, Phone, MapPin, X, ChevronDown, CalendarDays } from "lucide-react";
import { getStatus, schedule, weekOrder, fmtRange, store, telHref, mapsHref } from "../data";
import { useEscape, useLockScroll } from "../hooks";

const Ctx = createContext(null);
export const useStoreStatus = () => useContext(Ctx);

export function StoreStatusProvider({ children }) {
  const [now, setNow] = useState(() => new Date());
  const [modal, setModal] = useState(false);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, []);
  const status = useMemo(() => getStatus(now), [now]);
  const openHours = useCallback(() => setModal(true), []);
  const closeHours = useCallback(() => setModal(false), []);
  return (
    <Ctx.Provider value={{ status, openHours, closeHours }}>
      {children}
      {modal && <HoursModal />}
    </Ctx.Provider>
  );
}

/** Google-style clickable Open / Closed indicator. Click → full weekly timetable. */
export function StatusPill({ variant = "nav", showDetail = false, className = "" }) {
  const { status, openHours } = useStoreStatus();
  const shortLabel = status.state === "open" ? "Open" : status.state === "closing" ? "Closing soon" : "Closed";
  return (
    <button
      type="button" onClick={openHours} aria-haspopup="dialog"
      aria-label={`${status.label}. ${status.detail}. View weekly store timings`}
      className={`status-pill sp-${variant} st-${status.state} ${className}`}
    >
      <span className="sp-dot" aria-hidden="true" />
      <b className="sp-state">{shortLabel}</b>
      {showDetail && <><span className="sp-sep" aria-hidden="true">·</span><small>{status.detail}</small></>}
      <ChevronDown className="sp-chev" />
    </button>
  );
}

export function HoursList({ compact = false }) {
  const { status } = useStoreStatus();
  return (
    <ul className={`hours-list ${compact ? "compact" : ""}`}>
      {weekOrder.map((i) => {
        const d = schedule[i], today = i === status.day;
        return (
          <li key={d.day} className={`${today ? "today" : ""} ${d.open == null ? "off" : ""}`}>
            <span>{compact ? d.short : d.day}{today && <em>Today</em>}</span>
            <b>{fmtRange(d)}</b>
          </li>
        );
      })}
    </ul>
  );
}

export function GoogleHoursCard({ className = "" }) {
  const { status } = useStoreStatus();
  const [expanded, setExpanded] = useState(true);
  const shortLabel = status.state === "open" ? "Open" : status.state === "closing" ? "Closing soon" : "Closed";
  return (
    <div className={`g-hours-card st-${status.state} ${className}`}>
      <button type="button" className="g-hours-head" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
        <span className="g-hours-icon"><Clock /></span>
        <span className="g-hours-summary">
          <span className="g-hours-line">
            <span className="g-status-chip"><i className="g-dot" />{shortLabel}</span>
            <span className="g-hours-dot" aria-hidden="true">·</span>
            <span className="g-hours-detail">{status.detail}</span>
          </span>
          <small className="g-hours-sub">Today ({status.today.day}): <b>{fmtRange(status.today)}</b> · IST</small>
        </span>
        <ChevronDown className={`g-hours-chev ${expanded ? "open" : ""}`} />
      </button>
      {expanded && (
        <div className="g-hours-body">
          <HoursList />
          <div className="g-hours-foot">
            <span><MapPin size={14} /> Gomti Nagar, Lucknow</span>
            <a href={telHref}><Phone size={13} /> Confirm by call</a>
          </div>
        </div>
      )}
    </div>
  );
}

function HoursModal() {
  const { status, closeHours } = useStoreStatus();
  const closeRef = useRef(null);
  useLockScroll(true);
  useEscape(closeHours);
  useEffect(() => { closeRef.current?.focus(); }, []);
  return (
    <div className="modal-backdrop" onClick={closeHours}>
      <div className={`modal hours-modal st-${status.state}`} role="dialog" aria-modal="true" aria-labelledby="hours-title" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} className="modal-close" onClick={closeHours} aria-label="Close store timings"><X /></button>
        <div className="hours-hero">
          <span className="hours-badge"><i className="dot" />{status.label}</span>
          <h2 id="hours-title">Store timings</h2>
          <p><Clock /> {status.detail} · {status.today.day}</p>
        </div>
        <HoursList />
        <p className="hours-note"><CalendarDays /> Timings follow Indian Standard Time and may change on public holidays. Call to confirm.</p>
        <div className="modal-actions">
          <a className="btn btn-primary" href={telHref}><Phone /> Call store</a>
          <a className="btn btn-outline" href={mapsHref} target="_blank" rel="noreferrer"><MapPin /> Directions</a>
        </div>
        <small className="hours-address">{store.address}</small>
      </div>
    </div>
  );
}
