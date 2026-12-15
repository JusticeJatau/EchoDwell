import { useState } from "react";
import { LocateFixed, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";

const emptyUnit = {
  name: "",
  type: "flat",
  bedrooms: 1,
  bathrooms: 1,
  toilets: 1,
  totalUnits: 1,
  availableUnits: 1,
  rentAmount: "",
  rentPeriod: "annually",
};
export default function AddPropertyPage() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    propertyType: "house",
    location: {
      state: "Yobe",
      city: "Damaturu",
      area: "",
      publicAddress: "",
      privateAddress: "",
    },
    media: [],
    units: [{ ...emptyUnit }],
  });
  const [imageUrl, setImageUrl] = useState("");
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const locationField = (key, value) =>
    setForm({ ...form, location: { ...form.location, [key]: value } });
  const unitField = (index, key, value) =>
    setForm((current) => ({
      ...current,
      units: current.units.map((unit, unitIndex) =>
        unitIndex === index ? { ...unit, [key]: value } : unit,
      ),
    }));

  const addUnit = () =>
    setForm((current) => ({
      ...current,
      units: [...current.units, { ...emptyUnit, name: "" }],
    }));

  const removeUnit = (index) =>
    setForm((current) => ({
      ...current,
      units: current.units.filter((_, unitIndex) => unitIndex !== index),
    }));
  const useLocation = () =>
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) =>
        setForm({
          ...form,
          location: {
            ...form.location,
            geo: {
              type: "Point",
              coordinates: [coords.longitude, coords.latitude],
            },
          },
        }),
      () => setError("Location permission was not granted."),
      { enableHighAccuracy: true },
    );
  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setUploadingImage(true);
    setError("");
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read this image."));
        reader.readAsDataURL(file);
      });
      const { data } = await api.post("/media/property-image", { dataUrl });
      setUploadedImage(data.image);
      setImageUrl("");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (!form.units.length) throw new Error("Add at least one rentable unit.");
      const finalImageUrl = uploadedImage?.url || imageUrl.trim();
      if (!finalImageUrl) throw new Error("Add a property image before saving.");
      await api.post("/properties", {
        ...form,
        media: [{
          type: "image",
          url: finalImageUrl,
          ...(uploadedImage?.publicId && { publicId: uploadedImage.publicId }),
        }],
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
      setBusy(false);
    }
  };
  return (
    <section className="page-section property-form-page">
      <div className="section-heading">
        <span className="eyebrow">New property</span>
        <h1>Add a property or compound</h1>
        <p>
          Create the main property once, then describe the rentable units inside
          it.
        </p>
      </div>
      {error && <div className="notice error">{error}</div>}
      <form className="property-form" onSubmit={submit}>
        <div className="form-card">
          <h2>Property information</h2>
          <div className="form-grid">
            <label>
              Property title
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </label>
            <label>
              Property type
              <select
                value={form.propertyType}
                onChange={(e) =>
                  setForm({ ...form, propertyType: e.target.value })
                }
              >
                <option value="house">House</option>
                <option value="flat">Flat</option>
                <option value="compound">Compound</option>
                <option value="self-contained">Self-contained</option>
                <option value="shop">Shop</option>
                <option value="office">Office</option>
              </select>
            </label>
            <label className="full">
              Description
              <textarea
                required
                rows="5"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>
          </div>
        </div>
        <div className="form-card">
          <div className="form-card-title">
            <h2>Location</h2>
            <button
              type="button"
              className="location-button"
              onClick={useLocation}
            >
              <LocateFixed />
              Capture coordinates
            </button>
          </div>
          <div className="form-grid">
            {[
              ["state", "State"],
              ["city", "City"],
              ["area", "Area"],
              ["publicAddress", "Public address or landmark"],
              ["privateAddress", "Full private address"],
            ].map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  required={key !== "publicAddress"}
                  value={form.location[key]}
                  onChange={(e) => locationField(key, e.target.value)}
                />
              </label>
            ))}
          </div>
        </div>
        <div className="form-card">
          <div className="form-card-title">
            <div>
              <h2>Rentable units</h2>
              <p>Add each unit type available in this property.</p>
            </div>
            <button type="button" className="location-button" onClick={addUnit}>
              <Plus /> Add unit type
            </button>
          </div>
          {form.units.map((unit, index) => (
            <div className="unit-form" key={index}>
              <div className="form-card-title">
                <h3>Unit type {index + 1}</h3>
                {form.units.length > 1 && (
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => removeUnit(index)}
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="form-grid">
                <label>
                  Unit name
                  <input
                    required
                    value={unit.name}
                    onChange={(e) => unitField(index, "name", e.target.value)}
                    placeholder="e.g. Two-bedroom apartment"
                  />
                </label>
                <label>
                  Unit type
                  <select
                    value={unit.type}
                    onChange={(e) => unitField(index, "type", e.target.value)}
                  >
                    <option value="flat">Flat</option>
                    <option value="house">House</option>
                    <option value="self-contained">Self-contained</option>
                    <option value="room">Room</option>
                    <option value="shop">Shop</option>
                    <option value="office">Office</option>
                  </select>
                </label>
                <label>
                  Rent amount
                  <input
                    type="number"
                    min="1"
                    required
                    value={unit.rentAmount}
                    onChange={(e) => unitField(index, "rentAmount", e.target.value)}
                  />
                </label>
                <label>
                  Rent period
                  <select
                    value={unit.rentPeriod}
                    onChange={(e) => unitField(index, "rentPeriod", e.target.value)}
                  >
                    <option value="annually">Annually</option>
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                    <option value="daily">Daily</option>
                  </select>
                </label>
                <label>
                  Total units of this type
                  <input
                    type="number"
                    min="1"
                    required
                    value={unit.totalUnits}
                    onChange={(e) => unitField(index, "totalUnits", e.target.value)}
                  />
                </label>
                <label>
                  Available units
                  <input
                    type="number"
                    min="0"
                    required
                    value={unit.availableUnits}
                    onChange={(e) => unitField(index, "availableUnits", e.target.value)}
                  />
                </label>
                <label>
                  Bedrooms
                  <input
                    type="number"
                    min="0"
                    value={unit.bedrooms}
                    onChange={(e) => unitField(index, "bedrooms", e.target.value)}
                  />
                </label>
                <label>
                  Bathrooms
                  <input
                    type="number"
                    min="0"
                    value={unit.bathrooms}
                    onChange={(e) => unitField(index, "bathrooms", e.target.value)}
                  />
                </label>
                <label>
                  Toilets
                  <input
                    type="number"
                    min="0"
                    value={unit.toilets}
                    onChange={(e) => unitField(index, "toilets", e.target.value)}
                  />
                </label>
                <label>
                  Furnishing
                  <select
                    value={unit.furnishing || "unfurnished"}
                    onChange={(e) => unitField(index, "furnishing", e.target.value)}
                  >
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
          <h2>Property image</h2>
          <label>
            Upload an image (JPG, PNG or WebP, max 5 MB)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              disabled={uploadingImage}
            />
          </label>
          {uploadingImage && <p>Uploading image...</p>}
          {(uploadedImage?.url || imageUrl) && (
            <img
              className="property-image-preview"
              src={uploadedImage?.url || imageUrl}
              alt="Property preview"
            />
          )}
          <label>
            Or use an image URL
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setUploadedImage(null);
              }}
              placeholder="https://..."
            />
          </label>
        </div>
        <button disabled={busy || uploadingImage}>
          <Plus />
          {busy ? "Saving property…" : "Save property draft"}
        </button>
      </form>
    </section>
  );
}
