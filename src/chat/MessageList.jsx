import { useEffect, useRef } from "react";
import './messagelist.css'
export default function MessageList({ messages, decrypt }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="messages">
      {messages.map((msg, index) => (
        <div
          key={index}
          className={`bubble ${msg.mine ? "mine" : "theirs"}`}
        >
          {msg.mine ? msg.text : decrypt(msg)}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
