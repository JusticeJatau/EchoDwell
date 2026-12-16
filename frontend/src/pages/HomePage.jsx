import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Eye,
  Home,
  KeyRound,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";

const HERO_IMAGE = "/assets/images/hero_modern_residence_1797413434024.jpg";
const OWNER_IMAGE = "/assets/images/owner_property_walkthrough_1797413434054.jpg";

function SafePhoto({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`photo-fallback ${className || ""}`} role="img" aria-label={alt}>
        <Building2 size={32} />
        <span>{alt}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export default function HomePage({ compact = false }) {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const submit = (event) => {
    event.preventDefault();
    navigate(`/properties?search=${encodeURIComponent(search.trim())}`);
  };

  if (compact) {
    return (
      <section className="page-section narrow">
        <span className="eyebrow">How EchoDwell works</span>
        <h1>A clear path from search to viewing.</h1>
        <div className="steps">
          <article>
            <b>01. Search listings</b>
            <p>Browse verified homes by city, neighbourhood, property type, and total annual rent.</p>
          </article>
          <article>
            <b>02. Review every charge</b>
            <p>Inspect rent alongside agency, legal, caution, and service fees before you message.</p>
          </article>
          <article>
            <b>03. Arrange an inspection</b>
            <p>Message the verified owner or authorized agent and book a free in-person viewing.</p>
          </article>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Verified rental discovery</span>
          <h1>Find a home that fits—and know who listed it.</h1>
          <p>
            Search available homes by location, compare transparent rent and fee
            breakdowns, and schedule free inspections directly with verified owners
            and authorized agencies.
          </p>
          <form className="hero-search" onSubmit={submit}>
            <Search size={19} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search Damaturu, Abuja, Lagos, or area…"
              aria-label="Search rental properties"
            />
            <button type="submit">Search homes</button>
          </form>
          <div className="hero-links">
            <Link to="/properties">
              Browse available homes <ArrowRight size={16} />
            </Link>
            <Link to="/register">List a property</Link>
          </div>
        </div>
        <div className="hero-visual">
          <SafePhoto src={HERO_IMAGE} alt="Contemporary sunlit residential courtyard" />
          <div className="floating-card">
            <ShieldCheck size={20} />
            <div>
              <strong>Accountable property management</strong>
              <span>Every published home shows its verified owner or agency and complete fee schedule.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div>
          <Building2 size={18} />
          <span>Verified compounds, flats, and terrace homes</span>
        </div>
        <div>
          <MapPin size={18} />
          <span>Distance-aware discovery across Nigerian cities</span>
        </div>
        <div>
          <ShieldCheck size={18} />
          <span>Direct messaging &amp; free inspection scheduling</span>
        </div>
      </section>

      <section className="home-section">
        <div className="section-heading">
          <span className="eyebrow">For house seekers</span>
          <h2>Compare full costs before booking a visit.</h2>
          <p>
            No hidden surprises after you arrive. Review unit availability, utilities,
            and itemized charges up front.
          </p>
        </div>
        <div className="feature-grid">
          <article>
            <span className="editorial-index">01</span>
            <h3>Nearby discovery</h3>
            <p>Search by neighbourhood or sort available properties closest to your live coordinates.</p>
          </article>
          <article>
            <span className="editorial-index">02</span>
            <h3>Itemized charges</h3>
            <p>See rent, agency, legal, caution, and service fees before starting any conversation.</p>
          </article>
          <article>
            <span className="editorial-index">03</span>
            <h3>Free inspections</h3>
            <p>Propose a viewing window, confirm with the manager, and track every visit from your account.</p>
          </article>
        </div>
      </section>

      <section className="owner-section">
        <div className="owner-image">
          <SafePhoto src={OWNER_IMAGE} alt="Modern residential duplex exterior with paved walkway" />
        </div>
        <div className="owner-copy">
          <span className="eyebrow">For owners and agencies</span>
          <h2>One workspace for every compound, unit, and enquiry.</h2>
          <p>
            Record compounds with multiple unit types, authorize trusted agents per
            property, and keep real availability accurate without repeating listing details.
          </p>
          <ul>
            <li><ShieldCheck size={18} /> Verified owner and agency onboarding</li>
            <li><Building2 size={18} /> Multi-unit compound inventory tracking</li>
            <li><KeyRound size={18} /> Clear activation and monthly renewal plans</li>
          </ul>
          <Link className="button" to="/register">
            Start listing properties <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="process-section">
        <div className="section-heading">
          <span className="eyebrow">Rental safeguards</span>
          <h2>Inspect the property before making payment.</h2>
        </div>
        <div className="process-track">
          {[
            ["01.", Search, "Find a suitable home"],
            ["02.", Eye, "Review itemized fees"],
            ["03.", CalendarCheck, "Arrange a free inspection"],
            ["04.", Home, "Decide after viewing"],
          ].map(([number, Icon, label]) => (
            <article key={number}>
              <div className="process-top">
                <span>{number}</span>
                <Icon size={18} />
              </div>
              <strong>{label}</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="home-cta">
        <div>
          <span className="eyebrow">Ready to begin</span>
          <h2>Search confidently. List responsibly.</h2>
        </div>
        <div className="home-cta-actions">
          <Link className="button light" to="/properties">Find a property</Link>
          <Link className="button outline" to="/register">List a property</Link>
        </div>
      </section>
    </>
  );
}
