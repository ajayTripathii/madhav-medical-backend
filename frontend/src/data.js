/* ---------- Store profile ---------- */
export const TZ = "Asia/Kolkata";

/**
 * Weekly operating hours. Index follows JS Date#getDay(): 0 = Sunday … 6 = Saturday.
 * Times are minutes after midnight (store local time, IST).
 * Set `open: null` for a day the store is fully closed.
 */
export const schedule = [
  { day: "Sunday",    short: "Sun", open: 9 * 60, close: 14 * 60 },
  { day: "Monday",    short: "Mon", open: 8 * 60, close: 22 * 60 },
  { day: "Tuesday",   short: "Tue", open: 8 * 60, close: 22 * 60 },
  { day: "Wednesday", short: "Wed", open: 8 * 60, close: 22 * 60 },
  { day: "Thursday",  short: "Thu", open: 8 * 60, close: 22 * 60 },
  { day: "Friday",    short: "Fri", open: 8 * 60, close: 22 * 60 },
  { day: "Saturday",  short: "Sat", open: 8 * 60, close: 22 * 60 }
];
/** Display order for lists (Monday first). */
export const weekOrder = [1, 2, 3, 4, 5, 6, 0];

export const fmtTime = (m) => {
  const h = Math.floor(m / 60), mm = m % 60;
  return `${h % 12 || 12}:${String(mm).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};
export const fmtRange = (d) => (d.open == null ? "Closed" : `${fmtTime(d.open)} – ${fmtTime(d.close)}`);

/** Current weekday + minutes in the store's timezone, regardless of the visitor's device timezone. */
export function nowInStore(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const day = schedule.findIndex((d) => d.short === get("weekday"));
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** Live status computed from the schedule above — nothing is hard-coded as "open". */
export function getStatus(date = new Date()) {
  const { day, minutes } = nowInStore(date);
  const today = schedule[day];
  if (today.open != null && minutes >= today.open && minutes < today.close) {
    const left = today.close - minutes;
    return {
      state: left <= 60 ? "closing" : "open", isOpen: true, day, today,
      label: left <= 60 ? "Closing soon" : "Open now",
      detail: `Closes today at ${fmtTime(today.close)}`
    };
  }
  let detail = "Closed for today";
  if (today.open != null && minutes < today.open) {
    detail = `Opens today at ${fmtTime(today.open)}`;
  } else {
    for (let i = 1; i <= 7; i++) {
      const d = schedule[(day + i) % 7];
      if (d.open != null) { detail = `Opens ${i === 1 ? "tomorrow" : d.day} at ${fmtTime(d.open)}`; break; }
    }
  }
  return { state: "closed", isOpen: false, day, today, label: "Closed", detail };
}

export const store = {
  name: "Madhav Medical Store",
  tagline: "Licensed Retail Pharmacy & Healthcare",
  dlNumber: "DL-LKO-2026-12345",
  pharmacistReg: "UP-PC-REG-12345",
  fssai: "12726055000412",
  gstin: "09ABCDE1234F1Z5",
  phone: "+91 98765 43210",
  email: "care@madhavmedical.in",
  address: "Shop No. 12, Main Market, Gomti Nagar, Lucknow, Uttar Pradesh – 226010",
  // Kept for backwards compatibility; derived from the schedule so they never drift.
  hours: `Mon – Sat: ${fmtRange(schedule[1])}`,
  sunday: `Sunday: ${fmtRange(schedule[0])}`
};
export const telHref = `tel:${store.phone.replaceAll(" ", "")}`;
export const waHref = (text) =>
  `https://wa.me/${store.phone.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const mapsHref = "https://www.google.com/maps/search/?api=1&query=Gomti+Nagar+Lucknow+Uttar+Pradesh";

export const pharmacists = [
  { name: "Dr. Aarav Sharma", degree: "B.Pharm, M.Pharm", role: "Chief Pharmacist", reg: "UP-12345", image: "/images/doctor-male.jpg", exp: "12+ years" },
  { name: "Dr. Ananya Verma", degree: "B.Pharm, Pharm.D", role: "Registered Pharmacist", reg: "UP-67890", image: "/images/doctor-female.jpg", exp: "8+ years" },
  { name: "Dr. Rohan Mehta", degree: "B.Pharm, D.Pharm", role: "Clinical Pharmacy Specialist", reg: "UP-54321", image: "/images/pharmacist-consultation.jpg", exp: "6+ years" }
];

export const medicines = [
  { name: "Paracetamol 500mg", category: "Pain Relief", pack: "Strip of 10 tablets", price: "₹25", stock: "In Stock", image: "/images/med-tablets.jpg" },
  { name: "Vitamin C 500mg", category: "Vitamins", pack: "Strip of 10 tablets", price: "₹85", stock: "In Stock", image: "/images/med-vitamins.jpg" },
  { name: "Cough Relief Syrup", category: "Cough & Cold", pack: "100 ml bottle", price: "₹95", stock: "In Stock", image: "/images/med-syrup.jpg" },
  { name: "Antiseptic Liquid", category: "First Aid", pack: "100 ml bottle", price: "₹68", stock: "Low Stock", image: "/images/med-antiseptic.jpg" }
];
export const stockCategories = [...new Set(medicines.map((m) => m.category))];

export const documents = [
  { title: "Retail Drug Licence (Form 20 & 21)", number: "DL-LKO-2026-12345", detail: "State Drug Control Authority licence for retail sale of schedule & non-schedule medicines", date: "Valid through 31 Dec 2027", icon: "FileCheck2" },
  { title: "Registered Pharmacist Licence", number: "UP-PC-REG-12345", detail: "Uttar Pradesh Pharmacy Council registration for qualified dispensing", date: "Active · Verified", icon: "BadgeCheck" },
  { title: "FSSAI Food & Nutrition Licence", number: "12726055000412", detail: "Food Safety and Standards Authority of India registration for vitamins & supplements", date: "Valid through 31 Dec 2027", icon: "ShieldCheck" },
  { title: "GST Registration (GSTIN)", number: "09ABCDE1234F1Z5", detail: "Goods and Services Tax registration for compliant medical billing", date: "Active registration", icon: "ReceiptText" },
  { title: "Shop & Establishment Certificate", number: "UP-S&E-2026-07891", detail: "Municipal & labour department commercial establishment certificate", date: "Renewal due Dec 2027", icon: "Building2" },
  { title: "Bio-Medical Waste Authorisation", number: "UPPCB-BMW-2026-8841", detail: "Safe pharmaceutical & clinical waste disposal compliance", date: "Active compliance", icon: "ClipboardCheck" }
];
