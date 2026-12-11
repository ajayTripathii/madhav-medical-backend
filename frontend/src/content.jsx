import { Pill, Leaf, HeartPulse, Baby, Activity, ShieldCheck } from "lucide-react";

/** All images are local high-resolution assets in /public/images/ so they load fast and reliably. */
export const IMG = {
  doctorTeam: () => "/images/doctor-team.jpg",
  doctorMale: () => "/images/doctor-male.jpg",
  doctorFemale: () => "/images/doctor-female.jpg",
  pharmacyCounter: () => "/images/pharmacy-store.jpg",
  consultation: () => "/images/pharmacist-consultation.jpg",
  shelves: () => "/images/pharmacy-shelves.jpg",
  compliance: () => "/images/medical-compliance.jpg",
  essentials: () => "/images/med-essentials.jpg",
  medVitamins: () => "/images/med-vitamins.jpg",
  medSyrup: () => "/images/med-syrup.jpg",
  medTablets: () => "/images/med-tablets.jpg",
  medAntiseptic: () => "/images/med-antiseptic.jpg"
};

export const categories = [
  { name: "Pain Relief & Tablets", sub: "Everyday essentials", icon: Pill, cat: "Pain Relief", img: "/images/med-tablets.jpg" },
  { name: "Vitamins & Nutrition", sub: "Daily wellness", icon: Leaf, cat: "Vitamins", img: "/images/med-vitamins.jpg" },
  { name: "Cough & Cold", sub: "Syrups & relief", icon: HeartPulse, cat: "Cough & Cold", img: "/images/med-syrup.jpg" },
  { name: "First Aid & Care", sub: "Antiseptics & care", icon: ShieldCheck, cat: "First Aid", img: "/images/med-antiseptic.jpg" },
  { name: "Health Essentials", sub: "Devices & daily care", icon: Activity, cat: "Pain Relief", img: "/images/med-essentials.jpg" },
  { name: "Family Care", sub: "Trusted pharmacy range", icon: Baby, cat: "Vitamins", img: "/images/pharmacy-shelves.jpg" }
];

export const slides = [
  { tag: "Madhav Medical Store", title: "Genuine medicines. Trusted doctor care.", desc: "Licensed retail pharmacy providing authentic medicines, doctor-guided essentials, and caring support for your family.", cta: "Explore medicines", to: "/weekly-stock", image: "/images/doctor-team.jpg", alt: "Doctors and pharmacists at Madhav Medical Store", pill: "Licensed Pharmacy · DL-LKO-2026" },
  { tag: "Personal Pharmacy Care", title: "Expert guidance for healthier tomorrows.", desc: "From daily vitamins to prescription dispensing, consult our registered pharmacists and medical team.", cta: "Meet our team", to: "/about", image: "/images/pharmacist-consultation.jpg", alt: "Pharmacist assisting a customer at Madhav Medical Store", pill: "Registered Pharmacists" },
  { tag: "Here When You Need Us", title: "Your neighbourhood healthcare partner.", desc: "Clean, well-stocked pharmacy with transparent licensing and quick stock assistance over call or WhatsApp.", cta: "Contact our store", to: "/contact", image: "/images/pharmacy-store.jpg", alt: "Madhav Medical Store pharmacy interior", pill: "Open 7 Days a Week" }
];

export const gallery = [
  { img: "/images/pharmacy-store.jpg", alt: "Modern Madhav Medical Store counter and shelves", title: "Modern, hygienic pharmacy counter", text: "Organised medicine shelves with temperature-controlled storage and clean dispensing." },
  { img: "/images/pharmacist-consultation.jpg", alt: "Pharmacist guiding customer", title: "Personalised guidance & care", text: "Courteous, clear medical guidance and responsible prescription dispensing." },
  { img: "/images/pharmacy-shelves.jpg", alt: "Well-stocked medicine shelves", title: "Authentic medicines & daily nutrition", text: "100% genuine healthcare supplements sourced from authorized distributors." },
  { img: "/images/medical-compliance.jpg", alt: "Licensed pharmacy documentation", title: "Verified & transparent compliance", text: "Valid state drug licences and clean, compliant pharmacy standards." }
];

export const testimonials = [
  { name: "Neha S.", city: "Lucknow", text: "The team is polite and always helps me check product availability. A very welcoming neighbourhood pharmacy.", rating: 5 },
  { name: "Amit K.", city: "Gomti Nagar", text: "Clean store, helpful guidance and a smooth experience whenever I visit. It feels good to have a pharmacy nearby.", rating: 5 },
  { name: "Pooja M.", city: "Lucknow", text: "I appreciate the friendly service and the way the staff explains general product information patiently.", rating: 5 }
];

export const faqs = [
  ["How can I check medicine availability?", "Visit the Weekly Stock page or contact our store by phone or WhatsApp. The online list is a sample and should be confirmed with our team."],
  ["Can I call before visiting?", "Yes. Use the Call Us button to contact the store during opening hours and ask about general product availability."],
  ["Do I need a prescription for all medicines?", "Some medicines require a valid prescription. Our pharmacy team will follow applicable regulations and cannot dispense prescription medicines without the required prescription."],
  ["Are the prices shown online final?", "Prices shown online are indicative. Please confirm current MRP and stock availability with our pharmacy counter."]
];
