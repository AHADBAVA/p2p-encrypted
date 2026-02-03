import { useState } from "react";

export default function MessageInput({ peer, sendMessage }) {
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (!message.trim() || !peer) return;

    sendMessage(message);
    setMessage("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div style={styles.container}>
      <input
        style={styles.input}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type a secure message…"
      />
      <button style={styles.button} onClick={handleSend}>
        Send
      </button>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    gap: 8,
    padding: 10,
    borderTop: "1px solid #222",
  },
  input: {
    flex: 1,
    padding: 10,
    borderRadius: 6,
    border: "1px solid #333",
    background: "#111",
    color: "#fff",
  },
  button: {
    padding: "10px 16px",
    borderRadius: 6,
    border: "none",
    background: "#4f46e5",
    color: "#fff",
    cursor: "pointer",
  },
};
