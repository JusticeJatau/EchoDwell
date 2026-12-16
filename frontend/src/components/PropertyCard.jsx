import { useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Building2, MapPin } from "lucide-react";
import SavePropertyButton from "./SavePropertyButton.jsx";

export const money = (value) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value || 0);

const FALLBACK_IMAGE = "/assets/images/listing_compound_courtyard_1797413434241.jpg";

export default function PropertyCard({ property }) {
  const [imgFailed, setImgFailed] = useState(false);
  const unit =
    property.units?.find((item) => item.availableUnits > 0) ||
    property.units?.[0] ||
    {};
  const image = property.media?.find((item) => item.type === "image")?.url || FALLBACK_IMAGE;

  const metaParts = [
    property.propertyType ? property.propertyType.replace("-", " ") : "Rental",
    property.promotion?.type && property.promotion.type !== "none"
      ? property.promotion.type
      : null,
    property.distanceKm != null ? `${property.distanceKm} km away` : null,
  ].filter(Boolean);

  return (
    <article className="property-card">
      <Link className="property-card-link" to={`/properties/${property.slug}`}>
        <div className="property-image">
          {imgFailed ? (
            <div className="photo-fallback" role="img" aria-label={property.title}>
              <Building2 size={28} />
              <span>{property.title}</span>
            </div>
          ) : (
            <img
              src={image}
              alt={property.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
            />
          )}
        </div>
        <div className="property-content">
          <div className="property-meta" aria-label="Property attributes">
            {metaParts.map((part, idx) => (
              <span key={part}>
                {idx > 0 && <span className="meta-sep" aria-hidden="true">·</span>}
                <span>{part}</span>
              </span>
            ))}
          </div>
          <div className="card-heading">
            <h3>{property.title}</h3>
            <BadgeCheck size={17} aria-label="Verified listing" />
          </div>
          <p>
            <MapPin size={14} />
            <span>
              {property.location?.area}, {property.location?.city}
            </span>
          </p>
          <div className="card-footer">
            <strong>
              {money(unit.rentAmount)}{" "}
              <small>/ {unit.rentPeriod || "annually"}</small>
            </strong>
            <span>
              {unit.bedrooms ?? 0} bed · {unit.availableUnits ?? 0} open
            </span>
          </div>
        </div>
      </Link>
      <SavePropertyButton propertyId={property._id} />
    </article>
  );
}
