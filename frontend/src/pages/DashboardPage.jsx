import { useEffect, useState } from "react";
import {
  Building2,
  CalendarDays,
  CreditCard,
  Heart,
  MessageCircle,
  Plus,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useAuthStore } from "../store/authStore.js";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import Loading from "../components/Loading.jsx";
import { money } from "../components/PropertyCard.jsx";

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const seeker = user?.role === "seeker";
  const [properties, setProperties] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submittingId, setSubmittingId] = useState("");
  const [archivingId, setArchivingId] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const requests = [
          api.get("/conversations/"),
          api.get("/inspections/"),
        ];
        if (!seeker) requests.push(api.get("/properties/mine"));
        const results = await Promise.allSettled(requests);
        if (!active) return;
        const [conversationResult, inspectionResult, propertyResult] = results;
        if (conversationResult.status === "fulfilled") {
          setConversations(conversationResult.value.data.conversations || []);
        }
        if (inspectionResult.status === "fulfilled") {
          setInspections(inspectionResult.value.data.inspections || []);
        }
        if (!seeker && propertyResult?.status === "fulfilled") {
          setProperties(propertyResult.value.data.properties || []);
        }
        const failed = results.find((result) => result.status === "rejected");
        if (failed) setError(failed.reason.message || "Some dashboard information could not be loaded.");
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [seeker]);

  const pendingProperties = properties.filter((item) =>
    ["draft", "pending_review", "rejected"].includes(item.listingStatus),
  ).length;
  const publishedProperties = properties.filter(
    (item) => item.listingStatus === "published",
  ).length;
  const upcomingInspections = inspections.filter((item) =>
    ["pending", "counter_proposed", "confirmed"].includes(item.status),
  ).length;

  const archiveProperty = async (property) => {
    if (!window.confirm("Archive this property? It will no longer appear in public search.")) return;
    setArchivingId(property._id);
    setError("");
    try {
      const { data } = await api.patch(`/properties/${property._id}/archive`);
      setProperties((current) => current.map((item) =>
        item._id === property._id ? data.property : item,
      ));
    } catch (err) {
      setError(err.message);
    } finally {
      setArchivingId("");
    }
  };

  const submitForReview = async (property) => {
    setSubmittingId(property._id);
    setError("");
    try {
      const { data } = await api.post(`/properties/${property._id}/submit`);
      setProperties((current) => current.map((item) =>
        item._id === property._id ? data.property : item,
      ));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingId("");
    }
  };

  return (
    <section className="dashboard-page">
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">{seeker ? "My account" : "Property management"}</span>
          <h1>Hello, {user?.name?.split(" ")[0] || "there"}</h1>
          <p>
            {seeker
              ? "Keep track of your enquiries and property visits."
              : "View your listings, enquiries and scheduled inspections."}
          </p>
        </div>
        {!seeker && (
          <Link className="button" to="/dashboard/properties/new">
            <Plus /> Add property
          </Link>
        )}
      </div>

      {error && <div className="notice error">{error}</div>}

      {loading ? <Loading /> : (
        <>
          <div className="stat-grid">
            {seeker ? (
              <>
                <article><Heart /><span>Saved homes</span><strong>{user?.savedProperties?.length || 0}</strong></article>
                <article><MessageCircle /><span>Conversations</span><strong>{conversations.length}</strong></article>
                <article><CalendarDays /><span>Upcoming inspections</span><strong>{upcomingInspections}</strong></article>
                <article><Search /><span>Find a property</span><strong><Link to="/properties">Browse</Link></strong></article>
              </>
            ) : (
              <>
                <article><Building2 /><span>Published properties</span><strong>{publishedProperties}</strong></article>
                <article><ShieldCheck /><span>Needs attention</span><strong>{pendingProperties}</strong></article>
                <article><MessageCircle /><span>Conversations</span><strong>{conversations.length}</strong></article>
                <article><CalendarDays /><span>Upcoming inspections</span><strong>{upcomingInspections}</strong></article>
              </>
            )}
          </div>

          {seeker ? (
            <div className="dashboard-columns">
              <section className="dashboard-panel">
                <div>
                  <h2>Your conversations</h2>
                  <p>{conversations.length ? "Your recent property enquiries will appear here." : "You have not started a conversation yet."}</p>
                </div>
                <Link className="button" to="/properties">Browse properties</Link>
              </section>
              <section className="dashboard-panel">
                <div>
                  <h2>Your inspections</h2>
                  <p>{inspections.length ? `${inspections.length} inspection request(s) on your account.` : "You have no inspection requests yet."}</p>
                </div>
                <Link className="button" to="/properties">Find a home</Link>
              </section>
            </div>
          ) : (
            <section className="dashboard-list">
              <div className="dashboard-section-heading">
                <div>
                  <h2>Your properties</h2>
                  <p>Properties linked to your account or agent authorisation.</p>
                </div>
                <Link to="/dashboard/properties/new">Add another property</Link>
              </div>
              {properties.length ? (
                <div className="managed-property-list">
                  {properties.map((property) => {
                    const unitCount = property.units?.reduce((sum, unit) => sum + Number(unit.totalUnits || 0), 0) || 0;
                    const image = property.media?.find((item) => item.type === "image")?.url;
                    return (
                      <article className="managed-property" key={property._id}>
                        {image ? <img src={image} alt="" /> : <div className="managed-property-placeholder"><Building2 /></div>}
                        <div className="managed-property-info">
                          <h3>{property.title}</h3>
                          <p>{property.location?.area}, {property.location?.city}</p>
                          <span>{unitCount} unit(s) · {property.units?.length || 0} unit type(s)</span>
                        </div>
                        <div className="managed-property-status">
                          <span className={`status status-${property.listingStatus}`}>{property.listingStatus?.replaceAll("_", " ")}</span>
                          <strong>{money(property.units?.[0]?.rentAmount)}</strong>
                          <small>Starting rent</small>
                          {property.listingStatus !== "hidden" && (
                            <Link className="edit-property-link" to={`/dashboard/properties/${property._id}/edit`}>Edit property</Link>
                          )}
                          {["draft", "rejected"].includes(property.listingStatus) && (
                            <button
                              className="submit-review-button"
                              disabled={submittingId === property._id}
                              onClick={() => submitForReview(property)}
                            >
                              {submittingId === property._id ? "Submitting..." : "Submit for review"}
                            </button>
                          )}
                          {property.listingStatus === "published" && (
                            <button
                              className="archive-property-button"
                              disabled={archivingId === property._id}
                              onClick={() => archiveProperty(property)}
                            >
                              {archivingId === property._id ? "Archiving..." : "Archive"}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="empty">
                  <Building2 />
                  <h3>No properties added yet</h3>
                  <p>Add your first property to start managing its units and enquiries.</p>
                  <Link className="button" to="/dashboard/properties/new"><Plus /> Add property</Link>
                </div>
              )}
            </section>
          )}

          {!seeker && (
            <div className="dashboard-panel activation-panel">
              <CreditCard />
              <div>
                <h2>Account activation and verification</h2>
                <p>Check your membership status and complete any outstanding steps.</p>
              </div>
              <Link className="button" to="/billing">View membership</Link>
            </div>
          )}
        </>
      )}
    </section>
  );
}
