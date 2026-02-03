export default function MessageList({ messages, decrypt }) {
  return (
    <div style={styles.container}>
      {messages.map((msg, index) => {
        const text = msg.mine
          ? msg.text
          : decrypt(msg);

        return (
          <div
            key={index}
            style={{
              ...styles.message,
              alignSelf: msg.mine ? "flex-end" : "flex-start",
              background: msg.mine ? "#4f46e5" : "#222",
            }}
          >
            {text}
          </div>
        );
      })}
    </div>
  );
}

const styles = {
  container: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 6,
    padding: 12,
    overflowY: "auto",
  },
  message: {
    maxWidth: "70%",
    padding: 10,
    borderRadius: 8,
    color: "#fff",
    wordBreak: "break-word",
  },
};
