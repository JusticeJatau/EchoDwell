import { useEffect, useState } from "react";
import { UserPlus, Users } from "lucide-react";
import api from "../api/client.js";
import Loading from "../components/Loading.jsx";
import { useAuthStore } from "../store/authStore.js";

export default function AgentsPage() {
  const user = useAuthStore((state) => state.user);
  const canInvite = ["owner", "agency_admin"].includes(user?.role);
  const [authorizations, setAuthorizations] = useState([]);
  const [properties, setProperties] = useState([]);
  const [email, setEmail] = useState("");
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    const requests = [api.get("/agents/authorizations")];
    if (canInvite) requests.push(api.get("/properties/mine"));
    const results = await Promise.allSettled(requests);
    if (results[0].status === "fulfilled") {
      setAuthorizations(results[0].value.data.authorizations || []);
    } else setError(results[0].reason.message);
    if (canInvite && results[1]?.status === "fulfilled") {
      setProperties((results[1].value.data.properties || []).filter((item) =>
        ["published", "draft", "rejected"].includes(item.listingStatus),
      ));
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [canInvite]);

  const invite = async (event) => {
    event.preventDefault();
    setBusy("invite");
    setError("");
    setMessage("");
    try {
      await api.post("/agents/invite", {
        email: email.trim(),
        propertyIds: selected,
        permissions: {
          editProperty: false,
          createListings: true,
          uploadMedia: true,
          respondToChats: true,
          scheduleInspections: true,
          updateAvailability: true,
          approveApplications: false,
        },
      });
      setEmail("");
      setSelected([]);
      setMessage("Invitation sent to the agent.");
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const respond = async (authorization, accept) => {
    setBusy(authorization._id);
    setError("");
    try {
      await api.patch(`/agents/authorizations/${authorization._id}/respond`, { accept });
      setAuthorizations((items) => items.map((item) =>
        item._id === authorization._id
          ? { ...item, status: accept ? "active" : "revoked" }
          : item,
      ));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const revoke = async (authorization) => {
    setBusy(authorization._id);
    setError("");
    try {
      await api.patch(`/agents/authorizations/${authorization._id}/revoke`);
      setAuthorizations((items) => items.map((item) =>
        item._id === authorization._id ? { ...item, status: "revoked" } : item,
      ));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  if (loading) return <Loading />;

  return (
    <section className="dashboard-page">
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">Agent access</span>
          <h1>Agents and authorisations</h1>
          <p>Manage who can work on your properties, or respond to invitations from owners.</p>
        </div>
        <button className="location-button" onClick={load}>Refresh</button>
      </div>
      {error && <div className="notice error">{error}</div>}
      {message && <div className="notice success">{message}</div>}

      {canInvite && (
        <form className="agent-invite-panel" onSubmit={invite}>
          <h2><UserPlus /> Invite an agent</h2>
          <label>
            Agent account email
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="agent@example.com" />
          </label>
          <p>Select the properties this agent can manage.</p>
          <div className="agent-property-options">
            {properties.map((property) => (
              <label key={property._id}>
                <input
                  type="checkbox"
                  checked={selected.includes(property._id)}
                  onChange={(event) => setSelected((current) =>
                    event.target.checked
                      ? [...current, property._id]
                      : current.filter((id) => id !== property._id),
                  )}
                />
                <span>{property.title}</span>
              </label>
            ))}
            {!properties.length && <p className="muted">Add a property before inviting an agent.</p>}
          </div>
          <button disabled={busy === "invite" || !selected.length}>
            {busy === "invite" ? "Sending..." : "Send invitation"}
          </button>
        </form>
      )}

      <div className="agent-authorization-list">
        <h2><Users /> Authorisations</h2>
        {authorizations.length ? authorizations.map((authorization) => {
          const ownerView = authorization.owner?._id === (user?._id || user?.id);
          const person = ownerView ? authorization.agent : authorization.owner;
          return (
            <article className="agent-authorization" key={authorization._id}>
              <div>
                <h3>{person?.name || "Account"}</h3>
                <p>{person?.email || ""}</p>
                <p>{authorization.properties?.map((property) => property.title).join(", ") || "No properties assigned"}</p>
                <span className="status">{authorization.status}</span>
              </div>
              <div className="agent-authorization-actions">
                {!ownerView && authorization.status === "pending" && (
                  <>
                    <button disabled={busy === authorization._id} onClick={() => respond(authorization, true)}>Accept</button>
                    <button className="danger" disabled={busy === authorization._id} onClick={() => respond(authorization, false)}>Decline</button>
                  </>
                )}
                {ownerView && authorization.status === "active" && (
                  <button className="danger" disabled={busy === authorization._id} onClick={() => revoke(authorization)}>Revoke access</button>
                )}
              </div>
            </article>
          );
        }) : <div className="empty"><Users /><h3>No agent authorisations yet</h3></div>}
      </div>
    </section>
  );
}
