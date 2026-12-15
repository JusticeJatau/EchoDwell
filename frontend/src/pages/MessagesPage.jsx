import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MessageCircle, Send } from "lucide-react";
import api from "../api/client.js";
import Loading from "../components/Loading.jsx";
import { useAuthStore } from "../store/authStore.js";

export default function MessagesPage() {
  const { id } = useParams();
  const user = useAuthStore((state) => state.user);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/conversations")
      .then(({ data }) => {
        if (active) setConversations(data.conversations || []);
      })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!id) {
      setMessages([]);
      return;
    }
    let active = true;
    api.get(`/conversations/${id}/messages`)
      .then(({ data }) => { if (active) setMessages(data.messages || []); })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [id]);

  const send = async (event) => {
    event.preventDefault();
    if (!body.trim() || !id) return;
    setSending(true);
    setError("");
    try {
      const { data } = await api.post(`/conversations/${id}/messages`, { body: body.trim() });
      setMessages((current) => [...current, {
        ...data.message,
        sender: { _id: user?._id || user?.id, name: user?.name },
      }]);
      setBody("");
      setConversations((current) => current.map((conversation) =>
        conversation._id === id ? { ...conversation, lastMessageAt: new Date().toISOString() } : conversation,
      ));
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loading />;
  const activeConversation = conversations.find((conversation) => conversation._id === id);

  return (
    <section className="messages-page">
      <div className="messages-heading">
        <span className="eyebrow">Your inbox</span>
        <h1>Messages</h1>
      </div>
      {error && <div className="notice error">{error}</div>}
      <div className="messages-layout">
        <aside className="conversation-list">
          <h2>Conversations</h2>
          {conversations.length ? conversations.map((conversation) => {
            const other = conversation.participants?.find((participant) =>
              participant._id !== (user?._id || user?.id),
            );
            return (
              <Link
                key={conversation._id}
                to={`/messages/${conversation._id}`}
                className={`conversation-item ${conversation._id === id ? "active" : ""}`}
              >
                <strong>{other?.name || "Property contact"}</strong>
                <span>{conversation.property?.title || "Property enquiry"}</span>
                <small>{conversation.lastMessageAt ? new Date(conversation.lastMessageAt).toLocaleDateString() : ""}</small>
              </Link>
            );
          }) : <p className="muted">You have no conversations yet.</p>}
        </aside>
        <section className="message-thread">
          {activeConversation ? (
            <>
              <header>
                <div>
                  <h2>{activeConversation.property?.title || "Property enquiry"}</h2>
                  <span>{activeConversation.property?.location?.area || ""}</span>
                </div>
              </header>
              <div className="message-list">
                {messages.map((message) => {
                  const own = message.sender?._id === (user?._id || user?.id);
                  return (
                    <div className={`message-bubble ${own ? "own" : ""}`} key={message._id}>
                      <span>{message.sender?.name || (own ? "You" : "Property contact")}</span>
                      <p>{message.body}</p>
                      <small>{new Date(message.createdAt).toLocaleString()}</small>
                    </div>
                  );
                })}
                {!messages.length && <p className="muted">Send a message to start this conversation.</p>}
              </div>
              <form className="message-composer" onSubmit={send}>
                <textarea rows="2" value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a message..." required />
                <button disabled={sending || !body.trim()}><Send /> {sending ? "Sending..." : "Send"}</button>
              </form>
            </>
          ) : (
            <div className="empty">
              <MessageCircle />
              <h2>Select a conversation</h2>
              <p>Choose a property enquiry from the list to read and reply.</p>
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
