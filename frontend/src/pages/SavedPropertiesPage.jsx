import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import api from "../api/client.js";
import PropertyCard from "../components/PropertyCard.jsx";
import Loading from "../components/Loading.jsx";

export default function SavedPropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    api.get("/saved-properties")
      .then(({ data }) => setProperties(data.properties || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <section className="listing-page">
      <div className="listing-head">
        <div>
          <span className="eyebrow"><Heart size={16} /> Saved homes</span>
          <h1>Your saved properties</h1>
          <p>Properties you have saved for later.</p>
        </div>
        <button className="location-button" onClick={load}>Refresh</button>
      </div>
      {error && <div className="notice error">{error}</div>}
      {loading ? <Loading /> : properties.length ? (
        <div className="property-grid">
          {properties.map((property) => <PropertyCard key={property._id} property={property} />)}
        </div>
      ) : (
        <div className="empty">
          <Heart />
          <h2>No saved properties yet</h2>
          <p>Save a property from its listing card to find it here later.</p>
        </div>
      )}
    </section>
  );
}
