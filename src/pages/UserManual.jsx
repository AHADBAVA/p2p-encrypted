import { useNavigate } from "react-router-dom";
import "./chat.css";

export default function UserManual() {
  const navigate = useNavigate();

  return (
    <div className="chat-page">
      <div className="chat-card">
        <h2>📘 Secure Chat User Manual</h2>

        <ol className="manual-list">
          <li>
            One user clicks <b>Create Chat</b> and copies the invite.
          </li>
          <li>
            Share the invite with the other person securely
            (WhatsApp, Signal, in person).
          </li>
          <li>
            The other user clicks <b>Join Chat</b> and pastes the invite.
          </li>
          <li>
            They send back the response invite.
          </li>
          <li>
            Paste the response and connect securely.
          </li>
        </ol>

        <div className="security-box">
          🔐 Messages are end-to-end encrypted  
          <br />
          🚫 No servers, no history, no recovery  
          <br />
          🖥️ Encryption happens only on your device
        </div>

        <button className="action-btn" onClick={() => navigate("/")}>
          Back to Chat
        </button>
      </div>
    </div>
  );
}
