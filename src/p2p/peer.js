export function createPeer(isInitiator, onSignal, onMessage, onConnect) {
  const pc = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  });

  let channel = null;

  if (isInitiator) {
    channel = pc.createDataChannel("chat");
    setupChannel(channel);
  }

  pc.ondatachannel = (e) => {
    channel = e.channel;
    setupChannel(channel);
  };

  pc.onicecandidate = (e) => {
    if (e.candidate) {
      onSignal({ type: "ice", candidate: e.candidate });
    }
  };

  async function setupOffer() {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    onSignal({ type: "offer", sdp: offer });
  }

  async function handleSignal(signal) {
    if (signal.type === "offer") {
      await pc.setRemoteDescription(signal.sdp);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      onSignal({ type: "answer", sdp: answer });
    }

    if (signal.type === "answer") {
      await pc.setRemoteDescription(signal.sdp);
    }

    if (signal.type === "ice") {
      await pc.addIceCandidate(signal.candidate);
    }
  }

  function setupChannel(dc) {
    dc.onopen = () => onConnect && onConnect();
    dc.onmessage = (e) => onMessage(JSON.parse(e.data));
  }

  if (isInitiator) setupOffer();

  return {
    signal: handleSignal,
    send: (data) => channel?.send(JSON.stringify(data)),
  };
}
