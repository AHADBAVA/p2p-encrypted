import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPeer } from "../p2p/peer";
import MessageInput from "../chat/MessageInput";
import MessageList from "../chat/MessageList";
import { encryptMessage, decryptMessage } from "../crypto/encrypt";
import "./chat.css";

export default function ChatRoom() {
  const navigate = useNavigate();
  const identity = JSON.parse(localStorage.getItem("wevoa_identity"));

  const [peer, setPeer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [mode, setMode] = useState(null);
  const [invite, setInvite] = useState("");
  const [remoteInvite, setRemoteInvite] = useState("");
  const [responseInvite, setResponseInvite] = useState("");
  const [connected, setConnected] = useState(false);
  const [keysReady, setKeysReady] = useState(false);

  const theirPublicKeyRef = useRef(null);
  const signalsRef = useRef([]);

  useEffect(() => {
    if (!mode) return;

    const p = createPeer(
      mode === "host",
      (signal) => {
        signalsRef.current.push(signal);
        const bundle = JSON.stringify(
          { role: mode, signals: signalsRef.current },
          null,
          2,
        );
        mode === "host" ? setInvite(bundle) : setResponseInvite(bundle);
      },
      handleReceive,
      () => {
        p.send({ type: "key", publicKey: identity.publicKey });
        setConnected(true);
      },
    );

    setPeer(p);
  }, [mode]);

  const handleReceive = (data) => {
    if (data.type === "key") {
      theirPublicKeyRef.current = data.publicKey;
      setKeysReady(true);
      return;
    }

    if (data.type === "msg") {
      setMessages((prev) => [
        ...prev,
        { payload: data.payload, from: data.from, mine: false },
      ]);
    }
  };

  const applyRemoteInvite = () => {
    if (!peer || !remoteInvite.trim()) return;
    try {
      const parsed = JSON.parse(remoteInvite);
      parsed.signals.forEach((s) => peer.signal(s));
      setRemoteInvite("");
    } catch {
      alert("Invalid invite");
    }
  };

  const sendMessage = (text) => {
    const payload = encryptMessage(
      text,
      theirPublicKeyRef.current,
      identity.secretKey,
    );

    peer.send({
      type: "msg",
      from: identity.publicKey,
      payload,
    });

    setMessages((prev) => [...prev, { text, mine: true }]);
  };

  const decrypt = (msg) => {
    try {
      return decryptMessage(msg.payload, msg.from, identity.secretKey);
    } catch {
      return "🔐 Encrypted message";
    }
  };

  return (
    <div className="chat-page">
      <div className="chat-card">
        <div className="header">
          <h2>🔐 Secure P2P Chat</h2>
          <button className="manual-btn" onClick={() => navigate("/manual")}>
            User Manual
          </button>
        </div>

        {!mode && (
          <div className="mode-box">
            <button
              className="mode-btn primary"
              onClick={() => setMode("host")}
            >
              Create Chat
            </button>
            <button
              className="mode-btn success"
              onClick={() => setMode("join")}
            >
              Join Chat
            </button>
          </div>
        )}

        {mode === "host" && !connected && (
          <>
            <label className="label">Share this invite</label>
            <textarea readOnly value={invite} className="box" />

            <label className="label">Paste peer response</label>
            <textarea
              value={remoteInvite}
              onChange={(e) => setRemoteInvite(e.target.value)}
              className="box"
            />

            <button className="action-btn" onClick={applyRemoteInvite}>
              Connect Securely
            </button>
          </>
        )}

        {mode === "join" && !connected && (
          <>
            {!responseInvite ? (
              <>
                <label className="label">Paste invite from host</label>
                <textarea
                  value={remoteInvite}
                  onChange={(e) => setRemoteInvite(e.target.value)}
                  className="box"
                />
                <button className="action-btn" onClick={applyRemoteInvite}>
                  Connect Securely
                </button>
              </>
            ) : (
              <>
                <label className="label">Send this response to host</label>
                <textarea readOnly value={responseInvite} className="box" />
                <p className="muted">Waiting for host…</p>
              </>
            )}
          </>
        )}

        {connected && !keysReady && (
          <p className="muted">🔐 Establishing secure channel…</p>
        )}

        {connected && keysReady && (
          <div className="chat-layout">
            <div className="chat-messages">
              <MessageList messages={messages} decrypt={decrypt} />
            </div>

            <div className="chat-input">
              <MessageInput peer={peer} sendMessage={sendMessage} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
