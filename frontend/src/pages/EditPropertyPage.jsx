import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/client.js";
import Loading from "../components/Loading.jsx";

const blankUnit = {
  name: "",
  type: "flat",
  bedrooms: 1,
  bathrooms: 1,
  toilets: 1,
  totalUnits: 1,
  availableUnits: 1,
  rentAmount: "",
  rentPeriod: "annually",
  furnishing: "unfurnished",
};

export default function EditPropertyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/properties/${id}/manage`)
      .then(({ data }) => {
        const property = data.property;
        setForm({
          title: property.title || "",
          description: property.description || "",
          propertyType: property.propertyType || "house",
          location: {
            state: property.location?.state || "",
            city: property.location?.city || "",
            area: property.location?.area || "",
            publicAddress: property.location?.publicAddress || "",
            privateAddress: property.location?.privateAddress || "",
            geo: property.location?.geo,
          },
          amenities: property.amenities || [],
          utilities: property.utilities || {},
          media: property.media || [],
          units: property.units?.length ? property.units : [{ ...blankUnit }],
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const updateUnit = (index, key, value) => {
    setForm((current) => ({
      ...current,
      units: current.units.map((unit, unitIndex) =>
        unitIndex === index ? { ...unit, [key]: value } : unit,
      ),
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.patch(`/properties/${id}`, {
        ...form,
        units: form.units.map((unit) => ({
          ...unit,
          rentAmount: Number(unit.rentAmount),
          totalUnits: Number(unit.totalUnits),
          availableUnits: Number(unit.availableUnits),
          bedrooms: Number(unit.bedrooms),
          bathrooms: Number(unit.bathrooms),
          toilets: Number(unit.toilets),
        })),
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;
  if (!form) return <section className="page-section"><div className="notice error">{error || "Property not found."}</div><Link to="/dashboard">Back to dashboard</Link></section>;

  return (
    <section className="page-section property-form-page">
      <div className="section-heading">
        <span className="eyebrow">Property management</span>
        <h1>Edit property</h1>
        <p>Update the property details and unit information.</p>
      </div>
      {error && <div className="notice error">{error}</div>}
      <form className="property-form" onSubmit={submit}>
        <div className="form-card">
          <h2>Property information</h2>
          <div className="form-grid">
            <label>Property title<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
            <label>Property type
              <select value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value })}>
                {["house", "flat", "compound", "self-contained", "shop", "office", "land"].map((type) => <option key={type} value={type}>{type.replaceAll("-", " ")}</option>)}
              </select>
            </label>
            <label className="full">Description<textarea required rows="5" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          </div>
        </div>

        <div className="form-card">
          <h2>Location</h2>
          <div className="form-grid">
            {["state", "city", "area", "publicAddress", "privateAddress"].map((key) => (
              <label key={key}>{key === "publicAddress" ? "Public address or landmark" : key === "privateAddress" ? "Private address" : key[0].toUpperCase() + key.slice(1)}
                <input value={form.location[key] || ""} onChange={(e) => setForm({ ...form, location: { ...form.location, [key]: e.target.value } })} />
              </label>
            ))}
          </div>
        </div>

        <div className="form-card">
          <div className="form-card-title">
            <h2>Rentable units</h2>
            <button type="button" className="location-button" onClick={() => setForm({ ...form, units: [...form.units, { ...blankUnit }] })}><Plus /> Add unit type</button>
          </div>
          {form.units.map((unit, index) => (
            <div className="unit-form" key={unit._id || index}>
              <div className="form-card-title">
                <h3>Unit type {index + 1}</h3>
                {form.units.length > 1 && <button type="button" className="text-button" onClick={() => setForm({ ...form, units: form.units.filter((_, unitIndex) => unitIndex !== index) })}><Trash2 /> Remove</button>}
              </div>
              <div className="form-grid">
                <label>Unit name<input required value={unit.name} onChange={(e) => updateUnit(index, "name", e.target.value)} /></label>
                <label>Unit type
                  <select value={unit.type} onChange={(e) => updateUnit(index, "type", e.target.value)}>
                    {["flat", "house", "self-contained", "room", "shop", "office"].map((type) => <option key={type} value={type}>{type.replaceAll("-", " ")}</option>)}
                  </select>
                </label>
                <label>Rent amount<input type="number" min="1" required value={unit.rentAmount} onChange={(e) => updateUnit(index, "rentAmount", e.target.value)} /></label>
                <label>Rent period
                  <select value={unit.rentPeriod} onChange={(e) => updateUnit(index, "rentPeriod", e.target.value)}>
                    {["annually", "monthly", "weekly", "daily"].map((period) => <option key={period} value={period}>{period}</option>)}
                  </select>
                </label>
                <label>Total units<input type="number" min="1" required value={unit.totalUnits} onChange={(e) => updateUnit(index, "totalUnits", e.target.value)} /></label>
                <label>Available units<input type="number" min="0" required value={unit.availableUnits} onChange={(e) => updateUnit(index, "availableUnits", e.target.value)} /></label>
                <label>Bedrooms<input type="number" min="0" value={unit.bedrooms} onChange={(e) => updateUnit(index, "bedrooms", e.target.value)} /></label>
                <label>Bathrooms<input type="number" min="0" value={unit.bathrooms} onChange={(e) => updateUnit(index, "bathrooms", e.target.value)} /></label>
                <label>Toilets<input type="number" min="0" value={unit.toilets} onChange={(e) => updateUnit(index, "toilets", e.target.value)} /></label>
                <label>Furnishing
                  <select value={unit.furnishing || "unfurnished"} onChange={(e) => updateUnit(index, "furnishing", e.target.value)}>
                    <option value="unfurnished">Unfurnished</option>
                    <option value="semi-furnished">Semi-furnished</option>
                    <option value="furnished">Furnished</option>
                  </select>
                </label>
              </div>
            </div>
          ))}
        </div>

        <div className="form-card">
          <h2>Property photos</h2>
          <p>Current photos are kept when you save these changes.</p>
          <div className="edit-property-images">
            {form.media.filter((item) => item.type === "image").map((item) => <img key={item.publicId || item.url} src={item.url} alt="Property" />)}
          </div>
        </div>
        <button disabled={saving}><Save /> {saving ? "Saving changes..." : "Save changes"}</button>
      </form>
    </section>
  );
}
