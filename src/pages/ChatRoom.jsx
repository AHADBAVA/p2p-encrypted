import { useEffect, useRef, useState } from "react";
import { createPeer } from "../p2p/peer";
import MessageInput from "../chat/MessageInput";
import MessageList from "../chat/MessageList";
import { encryptMessage, decryptMessage } from "../crypto/encrypt";

export default function ChatRoom() {
  const identity = JSON.parse(localStorage.getItem("wevoa_identity"));

  const [peer, setPeer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [mode, setMode] = useState(null); // host | join
  const [invite, setInvite] = useState("");
  const [remoteInvite, setRemoteInvite] = useState("");
  const [responseInvite, setResponseInvite] = useState("");
  const [connected, setConnected] = useState(false);
  const [keysReady, setKeysReady] = useState(false);

  const theirPublicKeyRef = useRef(null);
  const signalsRef = useRef([]);

  // ───────────────────────────────
  // Create peer
  // ───────────────────────────────
  useEffect(() => {
    if (!mode) return;

    const isInitiator = mode === "host";

    const p = createPeer(
      isInitiator,
      (signal) => {
        signalsRef.current.push(signal);

        const bundle = JSON.stringify(
          { role: mode, signals: signalsRef.current },
          null,
          2
        );

        if (mode === "host") setInvite(bundle);
        else setResponseInvite(bundle);
      },
      handleReceive,
      () => {
        p.send({
          type: "key",
          publicKey: identity.publicKey,
        });
        setConnected(true);
      }
    );

    setPeer(p);
  }, [mode]);

  // ───────────────────────────────
  // Receive data
  // ───────────────────────────────
  const handleReceive = (data) => {
    if (data.type === "key") {
      theirPublicKeyRef.current = data.publicKey;
      setKeysReady(true);
      return;
    }

    if (data.type === "msg") {
      setMessages((prev) => [
        ...prev,
        {
          payload: data.payload,
          from: data.from,
          mine: false,
        },
      ]);
    }
  };

  // ───────────────────────────────
  // Apply signaling
  // ───────────────────────────────
  const applyRemoteInvite = () => {
    if (!peer || !remoteInvite.trim()) return;

    try {
      const parsed = JSON.parse(remoteInvite);
      parsed.signals.forEach((s) => peer.signal(s));
      setRemoteInvite("");
    } catch {
      alert("Invalid invite JSON");
    }
  };

  // ───────────────────────────────
  // Send message (CORRECT E2EE)
  // ───────────────────────────────
  const sendMessage = (text) => {
    if (!theirPublicKeyRef.current) return;

    const payload = encryptMessage(
      text,
      theirPublicKeyRef.current,
      identity.secretKey
    );

    const message = {
      type: "msg",
      from: identity.publicKey,
      payload,
    };

    peer.send(message);

    setMessages((prev) => [
      ...prev,
      {
        text,
        mine: true,
      },
    ]);
  };

  // ───────────────────────────────
  // Decrypt message
  // ───────────────────────────────
  const decrypt = (msg) => {
    try {
      return decryptMessage(
        msg.payload,
        msg.from,
        identity.secretKey
      );
    } catch {
      return "🔐 Encrypted message";
    }
  };

  return (
    <div style={styles.container}>
      <h2>💬 Secure P2P Chat</h2>

      {!mode && (
        <div style={styles.modeBox}>
          <button style={styles.button} onClick={() => setMode("host")}>
            Create Chat
          </button>
          <button
            style={{ ...styles.button, background: "#16a34a" }}
            onClick={() => setMode("join")}
          >
            Join Chat
          </button>
        </div>
      )}

      {mode === "host" && !connected && (
        <>
          <p style={styles.label}>Share this invite with your peer</p>
          <textarea readOnly value={invite} style={styles.box} />

          <p style={styles.label}>Paste peer response</p>
          <textarea
            value={remoteInvite}
            onChange={(e) => setRemoteInvite(e.target.value)}
            style={styles.box}
          />

          <button style={styles.button} onClick={applyRemoteInvite}>
            Connect Securely
          </button>
        </>
      )}

      {mode === "join" && !connected && (
        <>
          {!responseInvite ? (
            <>
              <p style={styles.label}>Paste invite from host</p>
              <textarea
                value={remoteInvite}
                onChange={(e) => setRemoteInvite(e.target.value)}
                style={styles.box}
              />
              <button style={styles.button} onClick={applyRemoteInvite}>
                Connect Securely
              </button>
            </>
          ) : (
            <>
              <p style={styles.label}>Send this response back to host</p>
              <textarea readOnly value={responseInvite} style={styles.box} />
              <p style={{ opacity: 0.6, fontSize: 12 }}>
                Waiting for host…
              </p>
            </>
          )}
        </>
      )}

      {connected && !keysReady && (
        <p style={{ opacity: 0.6 }}>🔐 Establishing secure channel…</p>
      )}

      {connected && keysReady && (
        <>
          <MessageList messages={messages} decrypt={decrypt} />
          <MessageInput peer={peer} sendMessage={sendMessage} />
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: 16,
    height: "100vh",
    background: "#000",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
  },
  modeBox: { display: "flex", gap: 12, marginBottom: 20 },
  label: { fontSize: 13, opacity: 0.7, marginBottom: 6 },
  box: {
    width: "100%",
    height: 120,
    background: "#111",
    color: "#0f0",
    border: "1px solid #333",
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
    fontFamily: "monospace",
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
