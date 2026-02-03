function Chat({ peer, encrypt }) {
  const [text, setText] = useState("");

  const send = () => {
    const encrypted = encrypt(text);
    peer.send(JSON.stringify(encrypted));
    setText("");
  };

  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={send}>Send</button>
    </>
  );
}
