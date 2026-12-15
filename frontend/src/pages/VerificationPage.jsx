import { useEffect, useState } from "react";
import { FileText, Upload } from "lucide-react";
import api from "../api/client.js";
import Loading from "../components/Loading.jsx";

export default function VerificationPage() {
  const [details, setDetails] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/billing/details")
      .then(({ data }) => setDetails(data))
      .catch((err) => setError(err.message));
  }, []);

  const upload = async (event) => {
    event.preventDefault();
    if (!file) return setError("Choose a document first.");
    if (file.size > 10 * 1024 * 1024) return setError("Document must be 10 MB or smaller.");
    setUploading(true);
    setError("");
    setMessage("");
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read this file."));
        reader.readAsDataURL(file);
      });
      const { data } = await api.post("/media/verification-document", {
        dataUrl,
        name: file.name,
      });
      setDetails((current) => ({
        ...current,
        organization: {
          ...current.organization,
          verificationStatus: data.verificationStatus,
          documents: [...(current.organization.documents || []), data.document],
        },
      }));
      setFile(null);
      event.target.reset();
      setMessage("Document uploaded. Your account is ready for admin review.");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  if (!details && !error) return <Loading />;

  const organization = details?.organization;
  const status = organization?.verificationStatus || "not_started";

  return (
    <section className="dashboard-page verification-page">
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">Account verification</span>
          <h1>Verify your account</h1>
          <p>Upload documents that confirm your identity or business details.</p>
        </div>
        <span className={`status status-${status}`}>{status.replaceAll("_", " ")}</span>
      </div>
      {error && <div className="notice error">{error}</div>}
      {message && <div className="notice success">{message}</div>}

      <div className="verification-panel">
        <h2>Documents</h2>
        <p>Accepted formats: PDF, JPG and PNG. Maximum file size: 10 MB.</p>
        <form onSubmit={upload}>
          <label className="verification-file">
            <Upload />
            <span>{file?.name || "Choose a verification document"}</span>
            <input
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
            />
          </label>
          <button disabled={!file || uploading}>
            <Upload /> {uploading ? "Uploading..." : "Upload document"}
          </button>
        </form>
        <div className="verification-documents">
          {organization?.documents?.length ? organization.documents.map((document, index) => (
            <article key={document._id || index}>
              <FileText />
              <div>
                <strong>{document.name || `Document ${index + 1}`}</strong>
                <span>{document.status || "pending"}</span>
              </div>
              <a href={document.url} target="_blank" rel="noreferrer">View</a>
            </article>
          )) : <p className="muted">No documents uploaded yet.</p>}
        </div>
      </div>
    </section>
  );
}
