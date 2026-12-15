import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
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
        <span className="eyebrow">How it works</span>
        <h1>Find a home and arrange a viewing.</h1>
        <div className="steps">
          <article>
            <b>01</b>
            <h3>Search listings</h3>
            <p>Browse homes by location, property type and rent.</p>
          </article>
          <article>
            <b>02</b>
            <h3>Contact the manager</h3>
            <p>Ask questions about a property before you visit.</p>
          </article>
          <article>
            <b>03</b>
            <h3>Arrange an inspection</h3>
            <p>Agree on a suitable time to see the property in person.</p>
          </article>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <BadgeCheck size={16} /> Rental listings
          </span>
          <h1>Find a home that fits your needs.</h1>
          <p>
            Browse rental properties, compare prices and contact the person
            managing each listing.
          </p>
          <form className="hero-search" onSubmit={submit}>
            <Search />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Enter an area, city or landmark"
              aria-label="Search rental properties"
            />
            <button>Search properties</button>
          </form>
          <div className="hero-links">
            <Link to="/properties">
              Browse properties <ArrowRight size={17} />
            </Link>
            <Link to="/register">List a property</Link>
          </div>
        </div>
        <div className="hero-visual">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85"
            alt="Modern residential home"
          />
          <div className="floating-card">
            <ShieldCheck />
            <div>
              <strong>Know who manages the listing</strong>
              <span>Check the listing details before arranging a visit.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div>
          <Building2 />
          <strong>Rental property listings</strong>
        </div>
        <div>
          <MapPin />
          <strong>Search by location</strong>
        </div>
        <div>
          <ShieldCheck />
          <strong>Owner and agent details</strong>
        </div>
      </section>

      <section className="home-section">
        <div className="section-heading">
          <span className="eyebrow">For people looking for a home</span>
          <h2>Compare properties before you arrange a visit.</h2>
          <p>
            Check the location, rent, available units and other charges shown
            on each listing.
          </p>
        </div>
        <div className="feature-grid">
          <article>
            <div className="feature-icon"><MapPin /></div>
            <h3>Search by area</h3>
            <p>Find properties in a city, neighbourhood or nearby location.</p>
          </article>
          <article>
            <div className="feature-icon"><Eye /></div>
            <h3>Check the costs</h3>
            <p>Review the rent and listed charges before contacting the manager.</p>
          </article>
          <article>
            <div className="feature-icon"><CalendarCheck /></div>
            <h3>Arrange a visit</h3>
            <p>Contact the property manager to discuss an inspection.</p>
          </article>
        </div>
      </section>

      <section className="owner-section">
        <div className="owner-image">
          <img
            src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=85"
            alt="Property owner reviewing a home"
          />
        </div>
        <div className="owner-copy">
          <span className="eyebrow">For property owners and agencies</span>
          <h2>Manage your rental listings in one place.</h2>
          <p>
            Add properties, record their units and keep availability up to
            date. Agencies can also work with authorised agents.
          </p>
          <ul>
            <li><BadgeCheck /> Submit your account for verification</li>
            <li><Building2 /> Manage properties and their units</li>
            <li><KeyRound /> Choose an account plan</li>
          </ul>
          <Link className="button" to="/register">
            Create an account <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="process-section">
        <div className="section-heading">
          <span className="eyebrow">Before you rent</span>
          <h2>Visit the property before making payment.</h2>
        </div>
        <div className="process-track">
          {[
            ["01", Search, "Find a property"],
            ["02", ShieldCheck, "Review the listing"],
            ["03", CalendarCheck, "Arrange an inspection"],
            ["04", Home, "Make your decision"],
          ].map(([number, Icon, label]) => (
            <article key={number}>
              <span>{number}</span>
              <Icon />
              <strong>{label}</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="home-cta">
        <div>
          <span className="eyebrow">EchoDwell</span>
          <h2>Start your property search.</h2>
        </div>
        <div>
          <Link className="button light" to="/properties">Find a property</Link>
          <Link className="button outline" to="/register">List a property</Link>
        </div>
      </section>
    </>
  );
}
