import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore.js";
import api from "../api/client.js";

export default function SavePropertyButton({ propertyId }) {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setSaved(Boolean(user?.savedProperties?.some((id) => String(id) === String(propertyId))));
  }, [user, propertyId]);

  if (user?.role !== "seeker") return null;

  const toggle = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) return navigate("/login");
    setBusy(true);
    setError("");
    try {
      if (saved) {
        await api.delete(`/saved-properties/${propertyId}`);
        setSaved(false);
        useAuthStore.setState((state) => ({
          user: {
            ...state.user,
            savedProperties: (state.user?.savedProperties || []).filter(
              (id) => String(id) !== String(propertyId),
            ),
          },
        }));
      } else {
        await api.post(`/saved-properties/${propertyId}`);
        setSaved(true);
        useAuthStore.setState((state) => ({
          user: {
            ...state.user,
            savedProperties: [...(state.user?.savedProperties || []), propertyId],
          },
        }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className={`save-property-button ${saved ? "saved" : ""}`}
      onClick={toggle}
      disabled={busy}
      aria-label={saved ? "Remove saved property" : "Save property"}
      title={error || (saved ? "Remove from saved homes" : "Save this property")}
    >
      <Heart fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
