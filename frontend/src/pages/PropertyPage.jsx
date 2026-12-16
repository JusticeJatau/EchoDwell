import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import api from "../api/client.js";
import Loading from "../components/Loading.jsx";
import { money } from "../components/PropertyCard.jsx";
import { useAuthStore } from "../store/authStore.js";

const FALLBACK_GALLERY = "/assets/images/hero_modern_residence_1797413434024.jpg";

function GalleryImage({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`photo-fallback ${className || ""}`} role="img" aria-label={alt}>
        <Building2 size={28} />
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

export default function PropertyPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [property, setProperty] = useState(null);
  const [selectedUnitId, setSelectedUnitId] = useState("");
  const [inspectionOpen, setInspectionOpen] = useState(false);
  const [scheduledFor, setScheduledFor] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setProperty(null);
    setError("");
    api.get(`/properties/${slug}`)
      .then(({ data }) => {
        setProperty(data.property);
        const available = data.property.units?.find((item) => item.availableUnits > 0);
        setSelectedUnitId(available?._id || data.property.units?.[0]?._id || "");
      })
      .catch((err) => setError(err.message));
  }, [slug]);

  const unit = useMemo(
    () => property?.units?.find((item) => item._id === selectedUnitId) || property?.units?.[0],
    [property, selectedUnitId],
  );

  const feeRows = useMemo(() => {
    if (!unit?.fees) return [];
    return [
      ["Agency fee", unit.fees.agency],
      ["Legal fee", unit.fees.legal],
      ["Caution deposit", unit.fees.caution],
      ["Service charge", unit.fees.service],
    ].filter(([, amount]) => Number(amount) > 0);
  }, [unit]);

  const startConversation = async () => {
    if (!user) return navigate("/login");
    if (user.role !== "seeker") {
      setError("Sign in with a house seeker account to contact this property.");
      return;
    }
    if (!unit?._id) return setError("Choose an available unit first.");
    setBusy("message");
    setError("");
    try {
      const { data } = await api.post("/conversations", {
        propertyId: property._id,
        unitId: unit._id,
      });
      navigate(`/messages/${data.conversation._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const requestInspection = async (event) => {
    event.preventDefault();
    if (!user) return navigate("/login");
    if (user.role !== "seeker") {
      setError("Sign in with a house seeker account to request an inspection.");
      return;
    }
    setBusy("inspection");
    setError("");
    try {
      await api.post("/inspections", {
        propertyId: property._id,
        unitId: unit._id,
        scheduledFor: new Date(scheduledFor).toISOString(),
        note: note.trim(),
      });
      setSuccess("Your inspection request has been sent.");
      setInspectionOpen(false);
      setScheduledFor("");
      setNote("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  if (error && !property) {
    return <div className="page-section"><div className="notice error">{error}</div></div>;
  }
  if (!property) return <Loading />;

  const images = property.media?.filter((item) => item.type === "image") || [];
  const gallery = images.length ? images : [{ url: FALLBACK_GALLERY }];
  const utilities = Object.entries(property.utilities || {}).filter(([, val]) => Boolean(val));

  return (
    <section className="property-page">
      <div className="detail-gallery">
        {gallery.slice(0, 3).map((image, index) => (
          <GalleryImage
            key={image.url + index}
            className={index === 0 ? "primary" : ""}
            src={image.url}
            alt={`${property.title} view ${index + 1}`}
          />
        ))}
      </div>
      <div className="detail-layout">
        <article>
          <span className="eyebrow">
            <BadgeCheck size={15} /> {property.propertyType?.replace("-", " ")} listing
          </span>
          <h1>{property.title}</h1>
          <p className="location">
            <MapPin size={16} />
            {property.location?.publicAddress || `${property.location?.area}, ${property.location?.city}`}
          </p>
          <div className="detail-price">
            {money(unit?.rentAmount)} <small>/ {unit?.rentPeriod || "annually"}</small>
          </div>
          <p className="description">{property.description}</p>

          <h2>Available units</h2>
          <div className="unit-list">
            {property.units.map((item) => (
              <button
                type="button"
                className={`unit unit-selectable ${selectedUnitId === item._id ? "selected" : ""}`}
                key={item._id}
                disabled={item.availableUnits < 1}
                onClick={() => setSelectedUnitId(item._id)}
              >
                <span className="unit-details">
                  <strong>{item.name}</strong>
                  <span>{item.bedrooms} bed · {item.bathrooms} bath · {item.furnishing}</span>
                </span>
                <span className="unit-details unit-price">
                  <strong>{money(item.rentAmount)}</strong>
                  <span>{item.availableUnits} of {item.totalUnits} available</span>
                </span>
              </button>
            ))}
          </div>

          {feeRows.length > 0 && (
            <div className="detail-breakdown">
              <h2>Transparent fee breakdown</h2>
              <div className="fee-table">
                <div>
                  <span>Base rent ({unit?.rentPeriod || "annually"})</span>
                  <strong>{money(unit?.rentAmount)}</strong>
                </div>
                {feeRows.map(([label, amount]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{money(amount)}</strong>
                  </div>
                ))}
                <div className="fee-total">
                  <span>Estimated initial move-in total</span>
                  <strong>
                    {money(
                      (unit?.rentAmount || 0) +
                        feeRows.reduce((sum, [, val]) => sum + Number(val || 0), 0),
                    )}
                  </strong>
                </div>
              </div>
            </div>
          )}

          {utilities.length > 0 && (
            <div className="detail-breakdown">
              <h2>Utilities &amp; infrastructure</h2>
              <div className="utility-grid">
                {utilities.map(([key, value]) => (
                  <div key={key}>
                    <span>{key.replace(/([A-Z])/g, " $1").trim()}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        <aside className="contact-card">
          <ShieldCheck size={22} />
          <h3>
            {property.managementType === "owner"
              ? "Owner-managed property"
              : "Managed by an authorized agent or agency"}
          </h3>
          <p>Contact the property manager or request a free time to inspect this property.</p>
          {error && <div className="notice error">{error}</div>}
          {success && <div className="notice success">{success}</div>}
          <button onClick={startConversation} disabled={busy !== "" || !unit || unit.availableUnits < 1}>
            <MessageCircle size={17} /> {busy === "message" ? "Starting conversation..." : "Message property manager"}
          </button>
          <button
            className="secondary"
            onClick={() => {
              if (!unit || unit.availableUnits < 1) return setError("This unit is not currently available.");
              if (!user) return navigate("/login");
              setInspectionOpen(true);
            }}
            disabled={busy !== "" || !unit || unit.availableUnits < 1}
          >
            <CalendarDays size={17} /> Request an inspection
          </button>
          {inspectionOpen && (
            <form className="inspection-form" onSubmit={requestInspection}>
              <label>
                Preferred date and time
                <input
                  type="datetime-local"
                  required
                  min={new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16)}
                  value={scheduledFor}
                  onChange={(event) => setScheduledFor(event.target.value)}
                />
              </label>
              <label>
                Note (optional)
                <textarea
                  rows="3"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Add a note for the property manager"
                />
              </label>
              <div className="inspection-actions">
                <button type="submit" disabled={busy === "inspection"}>
                  {busy === "inspection" ? "Sending..." : "Send request"}
                </button>
                <button type="button" className="secondary" onClick={() => setInspectionOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </aside>
      </div>
    </section>
  );
}
