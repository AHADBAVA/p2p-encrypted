import { useState, useEffect } from "react";
import { createIdentity } from "../crypto/identity";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const [identity, setIdentity] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem("wevoa_identity");
    if (!saved) {
      const id = createIdentity();
      localStorage.setItem("wevoa_identity", JSON.stringify(id));
      setIdentity(id);
    } else {
      setIdentity(JSON.parse(saved));
    }
  }, []);

  if (!identity) {
    return (
      <div style={styles.loading}>
        Generating secure identity…
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Wevoa</h1>
        <p style={styles.subtitle}>
          Private · Peer-to-Peer · Encrypted
        </p>

        <div style={styles.section}>
          <label style={styles.label}>Your Public ID</label>
          <textarea
            readOnly
            value={identity.publicKey}
            style={styles.textarea}
          />
          <p style={styles.helper}>
            Share this ID only with people you trust.
          </p>
        </div>

        <button style={styles.primaryBtn} onClick={() => navigate("/chat")}>
          Start Secure Chat
        </button>

        <p style={styles.warning}>
          ⚠️ No recovery. Clearing browser data permanently deletes your account.
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "radial-gradient(circle at top, #111827 0%, #000 60%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#e5e7eb",
    fontFamily: "Inter, system-ui, sans-serif",
  },

  card: {
    width: "100%",
    maxWidth: 480,
    background: "rgba(15,15,15,0.85)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 14,
    padding: "32px 28px",
    boxShadow:
      "0 20px 40px rgba(0,0,0,0.6)",
    backdropFilter: "blur(8px)",
  },

  title: {
    margin: 0,
    fontSize: 28,
    fontWeight: 700,
    letterSpacing: "0.5px",
  },

  subtitle: {
    marginTop: 6,
    marginBottom: 28,
    fontSize: 14,
    opacity: 0.75,
  },

  section: {
    marginBottom: 24,
  },

  label: {
    display: "block",
    fontSize: 13,
    marginBottom: 6,
    opacity: 0.7,
  },

  textarea: {
    width: "100%",
    height: 90,
    resize: "none",
    background: "#020617",
    color: "#22c55e",
    border: "1px solid #1f2933",
    borderRadius: 10,
    padding: 12,
    fontSize: 13,
    lineHeight: 1.4,
    outline: "none",
  },

  helper: {
    marginTop: 6,
    fontSize: 12,
    opacity: 0.55,
  },

  primaryBtn: {
    width: "100%",
    marginTop: 8,
    padding: "14px 0",
    borderRadius: 10,
    border: "none",
    background:
      "linear-gradient(135deg, #4f46e5, #6366f1)",
    color: "#fff",
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    transition: "transform 0.1s ease, box-shadow 0.1s ease",
    boxShadow:
      "0 8px 20px rgba(79,70,229,0.35)",
  },

  warning: {
    marginTop: 18,
    fontSize: 11,
    lineHeight: 1.5,
    opacity: 0.55,
    textAlign: "center",
  },

  loading: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#000",
    color: "#9ca3af",
    fontSize: 14,
  },
};
