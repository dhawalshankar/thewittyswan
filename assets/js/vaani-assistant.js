import { Room, RoomEvent, Track } from "https://cdn.jsdelivr.net/npm/livekit-client@2.16.1/+esm";

const launcher = document.getElementById("voice-assistant-launcher");
const panel = document.getElementById("voice-assistant-panel");
const status = document.getElementById("voice-assistant-status");
const startButton = document.getElementById("voice-assistant-start");
const stopButton = document.getElementById("voice-assistant-stop");

if (launcher && panel && status && startButton && stopButton) {
  let room = null;
  let sessionToken = null;
  let busy = false;
  let assistantTranscript = "";
  let navigationHandled = false;

  const setStatus = (message) => { status.textContent = message; };

  async function requestSession(action, token) {
    const response = await fetch("/api/vaani/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, sessionToken: token }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Vaani request failed.");
    return result;
  }

  async function endConversation(message = "Conversation ended.") {
    if (busy) return;
    busy = true;
    startButton.disabled = true;
    try {
      if (room) {
        room.disconnect();
        room = null;
      }
      if (sessionToken) {
        await requestSession("disconnect", sessionToken).catch(() => {});
        sessionToken = null;
      }
      assistantTranscript = "";
      setStatus(message);
    } finally {
      startButton.hidden = false;
      startButton.disabled = false;
      stopButton.hidden = true;
      busy = false;
    }
  }

  launcher.addEventListener("click", () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    launcher.setAttribute("aria-expanded", String(opening));
    if (opening) startButton.focus();
  });

  startButton.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    startButton.disabled = true;
    setStatus("Connecting to Vaani… allow microphone access when prompted.");
    try {
      const session = await requestSession("create");
      sessionToken = session.sessionToken;
      assistantTranscript = "";
      navigationHandled = false;
      const credentials = await requestSession("connect", sessionToken);
      room = new Room({ adaptiveStream: true, dynacast: true });
      room.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Audio) track.attach();
      });
      room.on(RoomEvent.TranscriptionReceived, (segments, participant) => {
        if (participant?.isLocal || navigationHandled) return;
        assistantTranscript = `${assistantTranscript} ${segments.map((segment) => segment.text || "").join(" ")}`.slice(-500);
        const text = assistantTranscript.toLowerCase();
        const match = text.match(/\bopening\s+(home|netsec|projects|literature|glossary|recommends|now)\s+now\b/);
        if (!match) return;
        const destination = [...document.querySelectorAll(".site-header nav a")]
          .find((link) => link.textContent.trim().toLowerCase() === match[1]);
        if (destination && destination.pathname !== window.location.pathname) {
          navigationHandled = true;
          destination.click();
        }
      });
      room.on(RoomEvent.Disconnected, () => {
        if (sessionToken && !busy) endConversation("The voice connection ended.");
      });
      await room.connect(credentials.url, credentials.token);
      await room.localParticipant.setMicrophoneEnabled(true);
      startButton.hidden = true;
      stopButton.hidden = false;
      setStatus("You’re connected. Ask Vaani about a page or article.");
    } catch (error) {
      if (room) room.disconnect();
      room = null;
      if (sessionToken) await requestSession("disconnect", sessionToken).catch(() => {});
      sessionToken = null;
      setStatus(error.message || "Could not start the voice session.");
    } finally {
      startButton.disabled = false;
      busy = false;
    }
  });

  stopButton.addEventListener("click", () => endConversation());
  window.addEventListener("pagehide", () => {
    if (room) room.disconnect();
  });
}
