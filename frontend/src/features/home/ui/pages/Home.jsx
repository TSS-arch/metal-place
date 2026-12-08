import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  ArrowRight,
  BadgeCheck,
  ShieldCheck,
  FlaskConical,
  Award,
  Target,
  ClipboardCheck,
  GraduationCap,
  FileCheck2,
  TestTube2,
  Beaker,
  CheckCircle2,
  Gauge,
  Cpu,
  MonitorSmartphone,
  Printer,
  Zap,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Instagram,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

/* ============================================================
   Metaloitte Labs — one-page professional website
   Content & contact details taken from the official brochures.
   Images load from /public/images (replace the files any time).
   ============================================================ */

const CONTACT = {
  phone: "9091995051",
  phoneHref: "tel:+919091995051",
  whatsapp: "https://wa.me/919091995051",
  email: "metaloittelabs@gmail.com",
  address: "14, Paranshil Lane, Khagra, Berhampore, Murshidabad, West Bengal, 742103",
  instagram: "https://www.instagram.com/metaloittelabs/",
};

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-slate-100">
      <Hero navigate={navigate} />
      <Products />
      <Services />
      <WhyUs />
      <Standards />
      <AssuranceStrip />
      <Contact />
      <Footer />
    </div>
  );
};

/* ---------------------------- HERO ---------------------------- */
const Hero = ({ navigate }) => (
  <section className="relative overflow-hidden bg-navy">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_-10%,rgba(217,165,40,0.22),transparent_60%),radial-gradient(55%_60%_at_-5%_110%,rgba(18,58,115,0.95),transparent_60%)]" />
    <div className="relative max-w-6xl mx-auto px-4 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
      <div>
        <div className="flex flex-col items-start gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-3 py-1 text-xs font-medium text-gold-light">
            <BadgeCheck size={14} />
            NABL Accredited · ISO/IEC 17025:2017 · NABLT0926WB19374
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-3 py-1 text-xs font-medium text-gold-light">
            <BadgeCheck size={14} />
            NABL Accredited · ISO/IEC 17043:2023 · NABLP1126WB01147
          </span>
        </div>

        <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-gold">
          Metaloitte Labs Private Limited
        </p>
        <h1 className="mt-2 text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.08] text-white">
          Precision in Every Test for{" "}
          <span className="text-gold">Precious Metals</span>
        </h1>
        <p className="mt-5 max-w-xl text-slate-300 text-base sm:text-lg leading-relaxed">
          A NABL-accredited testing laboratory &amp; Proficiency Testing Provider
          (PTP) for gold and silver — a trusted partner for Hallmarking Centres
          and Refineries across India. Reliable, traceable and impartial results,
          every time.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <a
            href="#products"
            className="group inline-flex items-center justify-center gap-2.5 h-[3.25rem] px-7 rounded-xl bg-gold hover:bg-gold-dark text-navy-deep font-semibold text-base shadow-card transition-colors"
          >
            Explore Products
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </a>
          <a
            href="#contact"
            className="inline-flex items-center justify-center gap-2.5 h-[3.25rem] px-7 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white font-medium text-base transition-colors"
          >
            <Phone size={18} />
            Get in Touch
          </a>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Award size={14} className="text-gold" /> ISO/IEC 17043 PT Provider
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-gold" /> BIS / IS Compliant
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FlaskConical size={14} className="text-gold" /> Gold &amp; Silver Specialists
          </span>
        </div>
      </div>

      <div className="relative">
        <HeroSlider />
        <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-card z-10">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy text-gold">
            <BadgeCheck size={20} />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-navy">NABL Accredited</p>
            <p className="text-xs text-slate-500">ISO/IEC 17025:2017</p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

/* -------------------------- PRODUCTS -------------------------- */
const PRODUCT_SPECS = [
  ["Principle", "Potentiometric Titration"],
  ["Measurement Range", "0.1% – 99.99% Ag"],
  ["Resolution", "0.01%"],
  ["Burette Volume", "10 mL / 20 mL (High Precision)"],
  ["Display", '7" Touch Screen (Color)'],
  ["Titration Mode", "Automatic / Manual"],
  ["Data & Report", "On-screen, USB & Printable"],
  ["Power Supply", "230 V AC, 50 Hz"],
];

const PRODUCT_FEATURES = [
  { icon: <Target size={18} />, text: "High Accuracy & Repeatability" },
  { icon: <Cpu size={18} />, text: "Fully Automated Titration" },
  { icon: <MonitorSmartphone size={18} />, text: "User-Friendly Touch Interface" },
  { icon: <Printer size={18} />, text: "Auto Calculation & Report Generation" },
  { icon: <Beaker size={18} />, text: "Compact, Robust & Lab-Ready Design" },
];

const REFERENCE_PRODUCTS = [
  {
    icon: <TestTube2 size={22} />,
    title: "Certified Reference Material (CRM)",
    desc: "Certified value with measurement uncertainty for calibration, method verification and validation — traceable to national / international standards.",
  },
  {
    icon: <Beaker size={22} />,
    title: "Standard Reference Material (SRM)",
    desc: "Well-characterized reference materials for Gold & Silver, for routine quality control and in-house calibration.",
  },
  {
    icon: <Users size={22} />,
    title: "Proficiency Testing (PT)",
    desc: "Performance evaluation and inter-laboratory comparison as per BIS / IS requirements.",
  },
];

// Gold Standard Reference Material — available karat grades and their fineness.
const SRM_GRADES = ["9K", "14K", "18K", "20K", "22K", "23K", "24K"];
const SRM_FINENESS = [
  ["9K", "375.0"],
  ["14K", "585.0"],
  ["18K", "750.0"],
  ["20K", "833.0"],
  ["22K", "916.0"],
  ["23K", "958.3"],
  ["24K", "999.9"],
];

const SRM_FEATURES = [
  { icon: <BadgeCheck size={18} />, text: "Certified Fineness with Stated Uncertainty" },
  { icon: <Target size={18} />, text: "Traceable to National / International Standards" },
  { icon: <ShieldCheck size={18} />, text: "For Calibration, Verification & Validation" },
  { icon: <ClipboardCheck size={18} />, text: "Ideal for Hallmarking Centres & Refineries" },
  { icon: <Beaker size={18} />, text: "Homogeneous & Stable Gold Standards" },
];

/* The two flagship offerings, shown one at a time with left/right arrows. */
const SilverTitraXSlide = () => (
  <div className="grid lg:grid-cols-2">
    <div className="p-8 lg:p-10">
      <span className="inline-flex items-center gap-2 rounded-full bg-gold/15 text-gold-light px-3 py-1 text-xs font-medium">
        <Zap size={13} /> Flagship Instrument
      </span>
      <h3 className="mt-4 text-2xl sm:text-3xl font-semibold">
        SilverTitraX <span className="text-gold">150</span>
      </h3>
      <p className="text-slate-300 mt-1">Potentiometric Auto Titrator — for accurate &amp; reliable silver testing</p>
      <p className="mt-4 text-slate-300 text-sm leading-relaxed max-w-md">
        Accurate determination of silver content (fineness), complying with
        applicable BIS / IS methods (e.g. IS 2113, IS 1417 references). Ideal
        for hallmarking, refinery and quality-control laboratories.
      </p>

      <ul className="mt-6 space-y-2.5">
        {PRODUCT_FEATURES.map((f) => (
          <li key={f.text} className="flex items-center gap-3 text-sm text-slate-200">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white/10 text-gold">
              {f.icon}
            </span>
            {f.text}
          </li>
        ))}
      </ul>

      <a
        href="#contact"
        className="mt-8 group inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-gold hover:bg-gold-dark text-navy-deep text-sm font-semibold transition-colors"
      >
        Request a Quote
        <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
      </a>
    </div>

    <div className="bg-navy-dark/60 p-8 lg:p-10 border-t lg:border-t-0 lg:border-l border-white/10">
      <BrandImage
        src="/images/silvertitrax.jpg"
        alt="SilverTitraX 150 Potentiometric Auto Titrator"
        className="aspect-[4/3] w-full rounded-xl ring-1 ring-white/10 mb-6"
        label="silvertitrax.jpg"
      />
      <h4 className="text-sm font-semibold text-gold-light flex items-center gap-2">
        <Gauge size={15} /> Key Specifications
      </h4>
      <dl className="mt-3 divide-y divide-white/10 text-sm">
        {PRODUCT_SPECS.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2">
            <dt className="text-slate-400">{k}</dt>
            <dd className="text-slate-100 font-medium text-right">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  </div>
);

const SRMSlide = () => (
  <div className="grid lg:grid-cols-2">
    <div className="p-8 lg:p-10">
      <span className="inline-flex items-center gap-2 rounded-full bg-gold/15 text-gold-light px-3 py-1 text-xs font-medium">
        <TestTube2 size={13} /> Reference Material
      </span>
      <h3 className="mt-4 text-2xl sm:text-3xl font-semibold">
        Standard Reference Material <span className="text-gold">(SRM)</span>
      </h3>
      <p className="text-slate-300 mt-1">Certified gold reference standards — for calibration, verification &amp; QC</p>
      <p className="mt-4 text-slate-300 text-sm leading-relaxed max-w-md">
        Well-characterised, homogeneous gold Standard Reference Materials with
        certified fineness and stated measurement uncertainty — traceable to
        national / international standards. Used for instrument calibration,
        method verification / validation and routine quality control.
      </p>

      {/* available karat grades (bold) */}
      <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-gold-light">
        Grades Available
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {SRM_GRADES.map((g) => (
          <span
            key={g}
            className="inline-flex items-center justify-center rounded-lg bg-white/10 px-3 py-1.5 text-sm font-bold text-white ring-1 ring-gold/30"
          >
            {g}
          </span>
        ))}
      </div>

      <ul className="mt-6 space-y-2.5">
        {SRM_FEATURES.map((f) => (
          <li key={f.text} className="flex items-center gap-3 text-sm text-slate-200">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white/10 text-gold">
              {f.icon}
            </span>
            {f.text}
          </li>
        ))}
      </ul>

      <a
        href="#contact"
        className="mt-8 group inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-gold hover:bg-gold-dark text-navy-deep text-sm font-semibold transition-colors"
      >
        Request a Quote
        <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
      </a>
    </div>

    <div className="bg-navy-dark/60 p-8 lg:p-10 border-t lg:border-t-0 lg:border-l border-white/10">
      <BrandImage
        src="/images/srm-gold.jpg"
        alt="Gold Standard Reference Material (SRM)"
        className="aspect-[4/3] w-full rounded-xl ring-1 ring-white/10 mb-6"
        label="srm-gold.jpg"
      />
      <h4 className="text-sm font-semibold text-gold-light flex items-center gap-2">
        <Gauge size={15} /> Grade &amp; Fineness
      </h4>
      <dl className="mt-3 divide-y divide-white/10 text-sm">
        {SRM_FINENESS.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2">
            <dt className="text-slate-400 font-semibold">{k} Gold</dt>
            <dd className="text-slate-100 font-medium text-right">{v} ‰ (parts per thousand)</dd>
          </div>
        ))}
      </dl>
    </div>
  </div>
);

const FLAGSHIP_SLIDES = [
  { key: "silvertitrax", render: <SilverTitraXSlide /> },
  { key: "srm", render: <SRMSlide /> },
];

const FlagshipSlider = () => {
  const [index, setIndex] = useState(0);
  const count = FLAGSHIP_SLIDES.length;
  const prev = () => setIndex((i) => (i - 1 + count) % count);
  const next = () => setIndex((i) => (i + 1) % count);

  return (
    <div className="relative rounded-3xl bg-navy text-white overflow-hidden shadow-card">
      {FLAGSHIP_SLIDES[index].render}

      {/* left / right navigation arrows */}
      <button
        onClick={prev}
        aria-label="Previous product"
        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-gold hover:text-navy-deep text-white backdrop-blur transition-colors"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={next}
        aria-label="Next product"
        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-gold hover:text-navy-deep text-white backdrop-blur transition-colors"
      >
        <ChevronRight size={20} />
      </button>

      {/* dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {FLAGSHIP_SLIDES.map((s, i) => (
          <button
            key={s.key}
            onClick={() => setIndex(i)}
            aria-label={`Show product ${i + 1}`}
            className={`h-2 rounded-full transition-all ${
              i === index ? "w-6 bg-gold" : "w-2 bg-white/40 hover:bg-white/70"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const Products = () => (
  <Section id="products" eyebrow="Our Offerings" title="Products & Services">
    {/* flagship offerings slider (SilverTitraX 150 + SRM) */}
    <FlagshipSlider />

    {/* reference materials */}
    <div className="mt-6 grid md:grid-cols-3 gap-5">
      {REFERENCE_PRODUCTS.map((p) => (
        <div key={p.title} className="rounded-2xl bg-white border border-slate-200 p-6 shadow-card">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy/5 text-navy mb-4">
            {p.icon}
          </span>
          <h3 className="text-base font-semibold text-navy">{p.title}</h3>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">{p.desc}</p>
        </div>
      ))}
    </div>
  </Section>
);

/* -------------------------- SERVICES -------------------------- */
const SERVICES = [
  {
    icon: <Users size={22} />,
    title: "Proficiency Testing (PT)",
    desc: "Performance evaluation and inter-laboratory comparison as per BIS / IS requirements.",
  },
  {
    icon: <TestTube2 size={22} />,
    title: "Certified Reference Material (CRM)",
    desc: "Certified values with measurement uncertainty for calibration, method verification and validation.",
  },
  {
    icon: <Beaker size={22} />,
    title: "Standard Reference Material (SRM)",
    desc: "Well-characterized reference materials for gold & silver for routine QC and in-house calibration.",
  },
  {
    icon: <FileCheck2 size={22} />,
    title: "Method Verification & Validation",
    desc: "Assistance in verification / validation of assays (e.g. IS 1418 – Gold, IS 2112 – Silver).",
  },
  {
    icon: <ClipboardCheck size={22} />,
    title: "Quality & Technical Support",
    desc: "Guidance on BIS / IS requirements, QMS, uncertainty, decision rules and other technical aspects.",
  },
  {
    icon: <GraduationCap size={22} />,
    title: "Training to BIS Recognised AHCs",
    desc: "Specialised training on gold & silver testing (Assaying & XRF), BIS methods and quality practices.",
  },
];

const Services = () => (
  <Section id="services" eyebrow="What We Do" title="Our Core Services" tone="light">
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {SERVICES.map((s) => (
        <div
          key={s.title}
          className="group rounded-2xl bg-white border border-slate-200 p-6 shadow-card hover:border-navy/30 transition-colors"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-gold mb-4">
            {s.icon}
          </span>
          <h3 className="text-base font-semibold text-navy">{s.title}</h3>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">{s.desc}</p>
        </div>
      ))}
    </div>
  </Section>
);

/* -------------------------- WHY US -------------------------- */
const WHY = [
  "NABL Accredited (ISO/IEC 17025:2017)",
  "ISO/IEC 17043 Accredited — Proficiency Testing Provider",
  "Specialised in Precious Metals (Gold & Silver)",
  "Reliable, Traceable & Impartial Results",
  "Technical Support for BIS Recognised AHCs",
  "Training on Gold & Silver Testing for AHCs",
  "Trusted by Hallmarking Centres & Refineries Across India",
];

const WhyUs = () => (
  <Section id="why" eyebrow="The Metaloitte Edge" title="Why Choose Us">
    <div className="grid md:grid-cols-2 gap-x-8 gap-y-4">
      {WHY.map((w) => (
        <div
          key={w}
          className="flex items-start gap-3 rounded-xl bg-white border border-slate-200 px-5 py-4 shadow-card"
        >
          <CheckCircle2 size={20} className="text-gold shrink-0 mt-0.5" />
          <span className="text-sm font-medium text-slate-700">{w}</span>
        </div>
      ))}
    </div>
  </Section>
);

/* ------------------------ STANDARDS ------------------------ */
const STANDARDS = [
  ["IS 1418", "Gold – Fire Assay (Cupellation Method)"],
  ["IS 2113", "Silver – Gravimetric Method"],
  ["IS 15820", "Assaying & Hallmarking of Yellow Gold Jewellery / Artifacts"],
  ["BIS Guidelines", "For AHC & Refineries"],
  ["ISO/IEC 17025", "General Requirements for Testing Laboratories"],
  ["ISO/IEC 17043", "Accredited (Proficiency Testing Provider)"],
];

const Standards = () => (
  <Section id="standards" eyebrow="Compliance" title="Standards & Compliances" tone="light">
    <div className="grid sm:grid-cols-2 gap-4">
      {STANDARDS.map(([code, desc]) => (
        <div
          key={code}
          className="flex items-center gap-4 rounded-xl bg-white border border-slate-200 px-5 py-4 shadow-card"
        >
          <span className="shrink-0 rounded-lg bg-gold/15 text-navy font-semibold text-sm px-3 py-2 min-w-[6.5rem] text-center">
            {code}
          </span>
          <span className="text-sm text-slate-600">{desc}</span>
        </div>
      ))}
    </div>

    {/* Accreditation certificate / licence */}
    <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 rounded-2xl bg-navy text-white px-6 py-6 shadow-card">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-gold shrink-0">
          <FileCheck2 size={24} />
        </span>
        <div>
          <h3 className="text-base font-semibold">
            ISO/IEC 17043:2023 Accreditation Certificate
          </h3>
          <p className="mt-1 text-sm text-slate-300">
            Proficiency Testing Provider &nbsp;·&nbsp; Licence No.{" "}
            <span className="font-medium text-gold-light">NABLP1126WB01147</span>
          </p>
        </div>
      </div>
      <a
        href="/certificates/NABLP1126WB01147.pdf"
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-gold hover:bg-gold-dark text-navy-deep text-sm font-semibold transition-colors shrink-0"
      >
        <FileCheck2 size={16} />
        View Certificate
        <ExternalLink size={15} className="transition-transform group-hover:translate-x-0.5" />
      </a>
    </div>
  </Section>
);

/* --------------------- ASSURANCE STRIP --------------------- */
const ASSURANCE = [
  { icon: <Target size={20} />, text: "Reliable & Impartial Services" },
  { icon: <ShieldCheck size={20} />, text: "BIS / IS Compliant" },
  { icon: <FileCheck2 size={20} />, text: "Supports Regulatory Compliance" },
  { icon: <BadgeCheck size={20} />, text: "Trusted by AHCs & Refineries" },
];

const AssuranceStrip = () => (
  <section className="bg-navy">
    <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
      {ASSURANCE.map((a) => (
        <div key={a.text} className="flex items-center gap-3 text-white">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-gold shrink-0">
            {a.icon}
          </span>
          <span className="text-sm font-medium leading-snug">{a.text}</span>
        </div>
      ))}
    </div>
  </section>
);

/* --------------------------- CONTACT --------------------------- */
const Contact = () => (
  <Section id="contact" eyebrow="Reach Us" title="Get in Touch">
    <div className="grid lg:grid-cols-3 gap-5">
      <ContactCard
        icon={<MapPin size={22} />}
        title="Visit Us"
        lines={[CONTACT.address]}
      />
      <ContactCard
        icon={<Phone size={22} />}
        title="Call Us"
        action={{ href: CONTACT.phoneHref, label: CONTACT.phone }}
        lines={["Mon – Sat, business hours"]}
      />
      <ContactCard
        icon={<Mail size={22} />}
        title="Email Us"
        action={{ href: `mailto:${CONTACT.email}`, label: CONTACT.email }}
        lines={["We reply within 1 business day"]}
      />
    </div>

    <div className="mt-5 flex flex-col sm:flex-row gap-3">
      <a
        href={CONTACT.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2.5 h-[3.25rem] px-7 rounded-xl bg-[#25D366] hover:bg-[#1ebe5a] text-white font-semibold text-base transition-colors shadow-card"
      >
        <MessageCircle size={20} />
        Chat on WhatsApp
      </a>
      <a
        href={CONTACT.phoneHref}
        className="inline-flex items-center justify-center gap-2.5 h-[3.25rem] px-7 rounded-xl bg-navy hover:bg-navy-light text-white font-medium text-base transition-colors"
      >
        <Phone size={18} />
        {CONTACT.phone}
      </a>
    </div>
  </Section>
);

const ContactCard = ({ icon, title, lines, action }) => (
  <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-card">
    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-gold mb-4">
      {icon}
    </span>
    <h3 className="text-base font-semibold text-navy">{title}</h3>
    {action && (
      <a
        href={action.href}
        className="mt-2 block text-sm font-semibold text-navy hover:text-gold transition-colors break-words"
      >
        {action.label}
      </a>
    )}
    {lines.map((l) => (
      <p key={l} className="mt-2 text-sm text-slate-500 leading-relaxed">
        {l}
      </p>
    ))}
  </div>
);

const Footer = () => (
  <footer className="bg-navy-deep text-slate-400">
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex flex-col items-center gap-5 text-center">
        <BrandLogo />
        <a
          href={CONTACT.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Metaloitte Labs on Instagram"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 hover:bg-gold text-white hover:text-navy-deep transition-colors"
        >
          <Instagram size={22} />
        </a>
      </div>

      {/* bottom bar: copyright left, credit right */}
      <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} Metaloitte Labs Private Limited. All rights reserved.
        </p>
        <p className="text-xs text-slate-500">
          Design &amp; Development by{" "}
          <span className="font-medium text-slate-300">Tounch Software Solutions</span>
        </p>
      </div>
    </div>
  </footer>
);

const BrandLogo = () => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="text-lg font-semibold text-white">
        Metaloitte<span className="text-gold">Labs</span>
      </span>
    );
  }
  return (
    <img
      src="/images/logo.png"
      alt="Metaloitte Labs"
      className="h-10 w-auto bg-white rounded-md px-3 py-1.5"
      onError={() => setFailed(true)}
    />
  );
};

/* -------------------- shared building blocks -------------------- */
const Section = ({ id, eyebrow, title, tone = "default", children }) => (
  <section id={id} className={tone === "light" ? "bg-white" : "bg-slate-100"}>
    <div className="max-w-6xl mx-auto px-4 py-14 lg:py-20">
      <div className="mb-9">
        <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-navy">{title}</h2>
        <span className="mt-3 block h-1 w-14 rounded-full bg-gold" />
      </div>
      {children}
    </div>
  </section>
);

/* -------------------- Hero auto-sliding carousel -------------------- */
// Drop hero1.jpg ... hero5.jpg in /public/images. Only the ones that exist
// are shown; they cross-fade automatically. Add as few or as many as you like.
const HERO_CANDIDATES = [
  "/images/hero1.jpg",
  "/images/hero2.jpg",
  "/images/hero3.jpg",
  "/images/hero4.jpg",
  "/images/hero5.jpg",
];
const FRAME =
  "aspect-[4/3] w-full rounded-2xl ring-1 ring-white/10 shadow-card overflow-hidden";

const HeroSlider = () => {
  const [slides, setSlides] = useState(null); // null = still checking
  const [index, setIndex] = useState(0);

  // Figure out which candidate images actually exist.
  useEffect(() => {
    let alive = true;
    Promise.all(
      HERO_CANDIDATES.map(
        (src) =>
          new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(src);
            img.onerror = () => resolve(null);
            img.src = src;
          })
      )
    ).then((found) => {
      if (alive) setSlides(found.filter(Boolean));
    });
    return () => {
      alive = false;
    };
  }, []);

  // Auto-advance (only when there is more than one image).
  useEffect(() => {
    if (!slides || slides.length <= 1) return;
    const t = setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      4500
    );
    return () => clearInterval(t);
  }, [slides]);

  // No images yet (or none found) -> branded placeholder.
  if (!slides || slides.length === 0) {
    return (
      <div className={`relative flex items-center justify-center bg-gradient-to-br from-navy-light to-navy-deep ${FRAME}`}>
        <div className="absolute inset-0 bg-[radial-gradient(40%_50%_at_70%_20%,rgba(217,165,40,0.25),transparent_60%)]" />
        <div className="relative text-center text-white/80 px-4">
          <FlaskConical size={38} className="mx-auto text-gold" />
          <p className="mt-3 text-sm font-medium">Metaloitte Labs</p>
          <p className="mt-1 text-xs text-white/50">
            Add <span className="font-mono">hero1.jpg … hero5.jpg</span> to /public/images
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative bg-navy-deep ${FRAME}`}>
      {slides.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={`Metaloitte Labs ${i + 1}`}
          className="absolute inset-0 h-full w-full object-contain transition-opacity duration-700"
          style={{ opacity: i === index ? 1 : 0 }}
        />
      ))}

      {/* dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-3 right-3 z-10 flex gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-2 rounded-full transition-all ${
                i === index ? "w-5 bg-gold" : "w-2 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const BrandImage = ({ src, alt, className, label }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={[
          "relative flex items-center justify-center overflow-hidden",
          "bg-gradient-to-br from-navy-light to-navy-deep ring-1 ring-white/10",
          className,
        ].join(" ")}
      >
        <div className="absolute inset-0 bg-[radial-gradient(40%_50%_at_70%_20%,rgba(217,165,40,0.25),transparent_60%)]" />
        <div className="relative text-center text-white/80 px-4">
          <FlaskConical size={38} className="mx-auto text-gold" />
          <p className="mt-3 text-sm font-medium">Metaloitte Labs</p>
          <p className="mt-1 text-xs text-white/50">
            Add <span className="font-mono">{label}</span> to /public/images
          </p>
        </div>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={["object-contain bg-navy-deep", className].join(" ")}
    />
  );
};

export default Home;
