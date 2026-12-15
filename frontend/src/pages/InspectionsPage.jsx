import { useEffect, useState } from "react";
import { CalendarDays, Check, Clock, X } from "lucide-react";
import api from "../api/client.js";
import Loading from "../components/Loading.jsx";
import { useAuthStore } from "../store/authStore.js";

export default function InspectionsPage() {
  const user = useAuthStore((state) => state.user);
  const manager = ["owner", "agent", "agency_admin", "agency_agent"].includes(user?.role);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = () => {
    setLoading(true);
    api.get("/inspections")
      .then(({ data }) => setItems(data.inspections || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const update = async (inspection, status) => {
    setBusyId(inspection._id);
    setError("");
    try {
      const { data } = await api.patch(`/inspections/${inspection._id}`, { status });
      setItems((current) => current.map((item) =>
        item._id === inspection._id
          ? { ...item, ...data.inspection, property: item.property, seeker: item.seeker, owner: item.owner, assignedAgent: item.assignedAgent }
          : item,
      ));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  if (loading) return <Loading />;

  return (
    <section className="dashboard-page">
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">Property visits</span>
          <h1>Inspections</h1>
          <p>{manager ? "Review inspection requests for your properties." : "View and manage your property inspection requests."}</p>
        </div>
        <button className="location-button" onClick={load}>Refresh</button>
      </div>
      {error && <div className="notice error">{error}</div>}
      <div className="inspection-list">
        {items.length ? items.map((item) => (
          <article className="inspection-item" key={item._id}>
            <div className="inspection-item-icon"><CalendarDays /></div>
            <div className="inspection-item-main">
              <h3>{item.property?.title || "Property inspection"}</h3>
              <p>{item.property?.location?.area}, {item.property?.location?.city}</p>
              <p>{manager ? `Requested by ${item.seeker?.name || "House seeker"}` : `Property contact: ${item.assignedAgent?.name || item.owner?.name || "Property manager"}`}</p>
              {item.note && <p>{item.note}</p>}
            </div>
            <div className="inspection-item-side">
              <strong>{new Date(item.scheduledFor).toLocaleString()}</strong>
              <span className={`status status-${item.status}`}>{item.status?.replaceAll("_", " ")}</span>
              {busyId === item._id ? <small>Updating...</small> : (
                <div className="inspection-item-actions">
                  {manager && item.status === "pending" && (
                    <>
                      <button onClick={() => update(item, "confirmed")}><Check /> Confirm</button>
                      <button className="danger" onClick={() => update(item, "cancelled")}><X /> Decline</button>
                    </>
                  )}
                  {manager && item.status === "counter_proposed" && String(item.proposedBy) !== String(user?._id || user?.id) && (
                    <button onClick={() => update(item, "confirmed")}><Check /> Accept new time</button>
                  )}
                  {manager && item.status === "confirmed" && !item.managerConfirmedCompletion && (
                    <button onClick={() => update(item, "completed")}><Check /> Confirm visit completed</button>
                  )}
                  {!manager && ["pending", "counter_proposed"].includes(item.status) && (
                    <button className="danger" onClick={() => update(item, "cancelled")}><X /> Cancel request</button>
                  )}
                  {!manager && item.status === "counter_proposed" && String(item.proposedBy) !== String(user?._id || user?.id) && (
                    <button onClick={() => update(item, "confirmed")}><Check /> Accept new time</button>
                  )}
                  {!manager && item.status === "confirmed" && !item.seekerConfirmedCompletion && (
                    <button onClick={() => update(item, "completed")}><Check /> Confirm visit completed</button>
                  )}
                </div>
              )}
            </div>
          </article>
        )) : (
          <div className="empty"><Clock /><h2>No inspection requests</h2><p>Inspection requests will appear here when someone arranges a visit.</p></div>
        )}
      </div>
    </section>
  );
}
