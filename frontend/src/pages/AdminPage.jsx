import { useEffect, useState } from "react";
import {
  Building2,
  CreditCard,
  FileText,
  Home,
  LogOut,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import api from "../api/client.js";
import { money } from "../components/PropertyCard.jsx";
import Logo from "../components/Logo.jsx";
import { useAuthStore } from "../store/authStore.js";

const sections = [
  ["overview", "Overview", Home],
  ["organizations", "Organizations", Building2],
  ["properties", "Property review", ShieldCheck],
  ["users", "Users", Users],
  ["payments", "Payments", CreditCard],
  ["activity", "Activity log", FileText],
  ["settings", "Pricing", Settings],
];

export default function AdminPage() {
  const logout = useAuthStore((state) => state.logout);
  const [active, setActive] = useState("overview");
  const [stats, setStats] = useState({});
  const [settings, setSettings] = useState(null);
  const [organizations, setOrganizations] = useState([]);
  const [properties, setProperties] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = async () => {
    setError("");
    const endpoints = [
      ["/admin/dashboard", (data) => setStats(data.stats || {})],
      ["/admin/settings", (data) => setSettings(data.settings)],
      ["/admin/organizations", (data) => setOrganizations(data.organizations || [])],
      ["/admin/properties/pending", (data) => setProperties(data.properties || [])],
      ["/admin/users?limit=100", (data) => setUsers(data.users || [])],
      ["/admin/payments?limit=100", (data) => setPayments(data.payments || [])],
      ["/admin/audit-logs?limit=100", (data) => setLogs(data.logs || [])],
    ];
    const results = await Promise.allSettled(endpoints.map(([url]) => api.get(url)));
    results.forEach((result, index) => {
      if (result.status === "fulfilled") endpoints[index][1](result.value.data);
    });
    const failed = results.find((result) => result.status === "rejected");
    if (failed) setError(failed.reason.message || "Some admin data could not be loaded.");
  };

  useEffect(() => { load(); }, []);

  const saveSettings = async () => {
    setBusyId("settings");
    setError("");
    try {
      const { data } = await api.patch("/admin/settings", settings);
      setSettings(data.settings);
      setMessage("Pricing settings saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  const reviewOrganization = async (organization, decision) => {
    setBusyId(organization._id);
    setError("");
    try {
      await api.patch(`/admin/organizations/${organization._id}/review`, {
        decision,
      });
      setOrganizations((items) => items.map((item) =>
        item._id === organization._id
          ? { ...item, verificationStatus: decision === "approve" ? "approved" : "rejected" }
          : item,
      ));
      setMessage(`Organization ${decision === "approve" ? "approved" : "rejected"}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  const reviewProperty = async (property, decision) => {
    setBusyId(property._id);
    setError("");
    try {
      await api.patch(`/admin/properties/${property._id}/review`, { decision });
      setProperties((items) => items.filter((item) => item._id !== property._id));
      setMessage(`Property ${decision === "approve" ? "approved" : "rejected"}.`);
      setStats((current) => ({
        ...current,
        pendingListings: Math.max(0, (current.pendingListings || 0) - 1),
        properties: decision === "approve" ? (current.properties || 0) + 1 : current.properties,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  const updateUserStatus = async (user) => {
    const status = user.status === "suspended" ? "active" : "suspended";
    setBusyId(user._id);
    setError("");
    try {
      await api.patch(`/admin/users/${user._id}/status`, { status });
      setUsers((items) => items.map((item) =>
        item._id === user._id ? { ...item, status } : item,
      ));
      setMessage(`Account ${status === "active" ? "reactivated" : "suspended"}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  const filteredUsers = users.filter((user) => {
    const term = search.trim().toLowerCase();
    return !term || [user.name, user.email, user.phone, user.role].some((value) =>
      String(value || "").toLowerCase().includes(term),
    );
  });

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Logo />
        <div className="admin-label"><ShieldCheck /> Platform admin</div>
        <nav>
          {sections.map(([id, label, Icon]) => (
            <button
              type="button"
              key={id}
              className={active === id ? "active" : ""}
              onClick={() => { setActive(id); setMessage(""); }}
            >
              <Icon /> {label}
            </button>
          ))}
        </nav>
        <button className="admin-logout" onClick={logout}><LogOut /> Sign out</button>
      </aside>

      <section className="dashboard-page admin-content">
        <div className="dashboard-head">
          <div>
            <span className="eyebrow">Platform administration</span>
            <h1>{sections.find(([id]) => id === active)?.[1] || "Overview"}</h1>
            <p>Manage EchoDwell accounts, listings and payments.</p>
          </div>
          <button className="location-button" onClick={load}>Refresh data</button>
        </div>

        {error && <div className="notice error">{error}</div>}
        {message && <div className="notice success">{message}</div>}

        {active === "overview" && (
          <div className="stat-grid admin">
            {[
              ["Users", stats.users, Users],
              ["Organizations", stats.organizations, Building2],
              ["Live properties", stats.properties, Home],
              ["Pending review", stats.pendingListings, Settings],
              ["Revenue", money(stats.revenue), CreditCard],
            ].map(([label, value, Icon]) => (
              <article key={label}><Icon /><span>{label}</span><strong>{value ?? "Not available"}</strong></article>
            ))}
          </div>
        )}

        {active === "organizations" && (
          <div className="admin-record-list">
            {organizations.length ? organizations.map((organization) => (
              <article className="admin-record" key={organization._id}>
                <div className="admin-record-main">
                  <h3>{organization.name}</h3>
                  <p>{organization.type} account · {organization.owner?.name || "No owner name"}</p>
                  <p>{organization.owner?.email || "No email"} · {organization.phone || organization.owner?.phone || "No phone"}</p>
                  <span className="status">{organization.verificationStatus?.replaceAll("_", " ")}</span>
                  {organization.documents?.length > 0 && (
                    <div className="document-links">
                      {organization.documents.map((document, index) => (
                        <a key={document._id || index} href={document.url} target="_blank" rel="noreferrer">{document.name || `Document ${index + 1}`}</a>
                      ))}
                    </div>
                  )}
                </div>
                <div className="admin-record-actions">
                  <button disabled={busyId === organization._id} onClick={() => reviewOrganization(organization, "approve")}>Approve</button>
                  <button className="danger" disabled={busyId === organization._id} onClick={() => reviewOrganization(organization, "reject")}>Reject</button>
                </div>
              </article>
            )) : <div className="empty"><Building2 /><h3>No organizations found</h3></div>}
          </div>
        )}

        {active === "properties" && (
          <div className="admin-record-list">
            {properties.length ? properties.map((property) => (
              <article className="admin-record" key={property._id}>
                <div className="admin-record-main">
                  <h3>{property.title}</h3>
                  <p>{property.location?.area}, {property.location?.city}, {property.location?.state}</p>
                  <p>Submitted by {property.owner?.name || "Unknown owner"} · {property.owner?.email || ""}</p>
                  <p>{property.units?.length || 0} unit type(s) · {property.media?.filter((item) => item.type === "image").length || 0} image(s)</p>
                </div>
                <div className="admin-record-actions">
                  <button disabled={busyId === property._id} onClick={() => reviewProperty(property, "approve")}>Approve listing</button>
                  <button className="danger" disabled={busyId === property._id} onClick={() => reviewProperty(property, "reject")}>Reject</button>
                </div>
              </article>
            )) : <div className="empty"><ShieldCheck /><h3>No properties waiting for review</h3></div>}
          </div>
        )}

        {active === "users" && (
          <div className="admin-table-wrap">
            <input className="admin-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, phone or role" />
            <div className="admin-record-list">
              {filteredUsers.map((user) => (
                <article className="admin-record" key={user._id}>
                  <div className="admin-record-main">
                    <h3>{user.name}</h3>
                    <p>{user.email} · {user.phone || "No phone number"}</p>
                    <p>{user.role?.replaceAll("_", " ")} · {user.organization?.name || "No organization"}</p>
                    <span className="status">{user.status}</span>
                  </div>
                  {user.role !== "platform_admin" && (
                    <div className="admin-record-actions">
                      <button className={user.status === "suspended" ? "" : "danger"} disabled={busyId === user._id} onClick={() => updateUserStatus(user)}>
                        {user.status === "suspended" ? "Reactivate" : "Suspend"}
                      </button>
                    </div>
                  )}
                </article>
              ))}
              {!filteredUsers.length && <div className="empty"><Users /><h3>No matching users</h3></div>}
            </div>
          </div>
        )}

        {active === "payments" && (
          <div className="admin-record-list">
            {payments.length ? payments.map((payment) => (
              <article className="admin-record" key={payment._id}>
                <div className="admin-record-main">
                  <h3>{money(payment.amount)} · {payment.purpose}</h3>
                  <p>{payment.user?.name || "Unknown user"} · {payment.user?.email || ""}</p>
                  <p>{payment.organization?.name || "No organization"} · {payment.reference}</p>
                  <span className="status">{payment.status}</span>
                </div>
                <small>{new Date(payment.createdAt).toLocaleString()}</small>
              </article>
            )) : <div className="empty"><CreditCard /><h3>No payments found</h3></div>}
          </div>
        )}

        {active === "activity" && (
          <div className="admin-record-list">
            {logs.length ? logs.map((entry) => (
              <article className="admin-record" key={entry._id}>
                <div className="admin-record-main">
                  <h3>{entry.action}</h3>
                  <p>{entry.actor?.name || "Unknown administrator"} · {entry.targetType || "Record"}</p>
                  <p>{entry.details?.reason || entry.targetId || "No additional details"}</p>
                </div>
                <small>{new Date(entry.createdAt).toLocaleString()}</small>
              </article>
            )) : <div className="empty"><FileText /><h3>No activity recorded</h3></div>}
          </div>
        )}

        {active === "settings" && settings && (
          <div className="settings-panel" id="settings">
            <div><h2>Membership pricing</h2><p>Set activation fees, renewal prices and the grace period.</p></div>
            <div className="form-grid">
              <label>Individual activation<input type="number" min="0" value={settings.pricing.individual.activation} onChange={(e) => setSettings({ ...settings, pricing: { ...settings.pricing, individual: { ...settings.pricing.individual, activation: Number(e.target.value) } } })} /></label>
              <label>Individual monthly<input type="number" min="0" value={settings.pricing.individual.monthly} onChange={(e) => setSettings({ ...settings, pricing: { ...settings.pricing, individual: { ...settings.pricing.individual, monthly: Number(e.target.value) } } })} /></label>
              <label>Individual annual<input type="number" min="0" value={settings.pricing.individual.annual} onChange={(e) => setSettings({ ...settings, pricing: { ...settings.pricing, individual: { ...settings.pricing.individual, annual: Number(e.target.value) } } })} /></label>
              <label>Agency activation<input type="number" min="0" value={settings.pricing.agency.activation} onChange={(e) => setSettings({ ...settings, pricing: { ...settings.pricing, agency: { ...settings.pricing.agency, activation: Number(e.target.value) } } })} /></label>
              <label>Agency monthly<input type="number" min="0" value={settings.pricing.agency.monthly} onChange={(e) => setSettings({ ...settings, pricing: { ...settings.pricing, agency: { ...settings.pricing.agency, monthly: Number(e.target.value) } } })} /></label>
              <label>Agency annual<input type="number" min="0" value={settings.pricing.agency.annual} onChange={(e) => setSettings({ ...settings, pricing: { ...settings.pricing, agency: { ...settings.pricing.agency, annual: Number(e.target.value) } } })} /></label>
              <label>Grace period (days)<input type="number" min="0" value={settings.gracePeriodDays} onChange={(e) => setSettings({ ...settings, gracePeriodDays: Number(e.target.value) })} /></label>
            </div>
            <button disabled={busyId === "settings"} onClick={saveSettings}>{busyId === "settings" ? "Saving..." : "Save pricing"}</button>
          </div>
        )}
      </section>
    </div>
  );
}
