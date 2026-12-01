import { Room, RoomEvent, Track } from "https://cdn.jsdelivr.net/npm/livekit-client@2.16.1/+esm";

const MAX_CALL_DURATION_MS = 150 * 1000;
const CALL_LIMIT_NOTICE = "You can use it more if you hire Dhawal.";
const launcher = document.getElementById("voice-assistant-launcher");
const panel = document.getElementById("voice-assistant-panel");
const status = document.getElementById("voice-assistant-status");
const startButton = document.getElementById("voice-assistant-start");
const stopButton = document.getElementById("voice-assistant-stop");
const minimizeButton = document.getElementById("voice-assistant-minimize");
const closeButton = document.getElementById("voice-assistant-close");
const messages = document.getElementById("voice-assistant-messages");
const messageForm = document.getElementById("voice-assistant-message-form");
const messageNameInput = document.getElementById("voice-assistant-message-name");
const messageInput = document.getElementById("voice-assistant-message");
const messageCount = document.getElementById("voice-assistant-message-count");
const messageStatus = document.getElementById("voice-assistant-message-status");
const messageSendButton = document.getElementById("voice-assistant-message-send");

if (launcher && panel && status && startButton && stopButton && minimizeButton && closeButton && messages && messageForm && messageNameInput && messageInput && messageCount && messageStatus && messageSendButton) {
  let room = null;
  let sessionToken = null;
  let busy = false;
  let assistantTranscript = "";
  let navigationHandled = false;
  let callStartedAt = 0;
  let callSequence = 0;
  let callTimer = null;
  let messageSent = false;
  let messageSending = false;
  let emailJsConfig = null;
  const transcriptNodes = new Map();

  const setStatus = (message) => { status.textContent = message; };

  function formatCallTime() {
    const seconds = Math.floor((Date.now() - callStartedAt) / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  }

  function addTranscript(segments, sender, participant) {
    const isUser = sender === "user";
    for (const segment of segments) {
      const text = (segment.text || "").trim();
      if (!text) continue;
      const key = `${callSequence}:${participant?.identity || sender}:${segment.id || `${segment.startTime || ""}-${segment.endTime || Date.now()}`}`;
      let entry = transcriptNodes.get(key);
      if (!entry) {
        const emptyMessage = messages.querySelector(".voice-assistant-empty");
        if (emptyMessage) emptyMessage.remove();
        const row = document.createElement("div");
        row.className = `voice-message-row ${isUser ? "user" : "assistant"}`;
        const senderLabel = document.createElement("span");
        senderLabel.className = "voice-message-sender";
        senderLabel.textContent = `${isUser ? "You" : "TheWittySwan assistant"} · ${formatCallTime()}`;
        const bubble = document.createElement("div");
        bubble.className = "voice-message-bubble";
        row.append(senderLabel, bubble);
        messages.append(row);
        entry = { row, senderLabel, bubble };
        transcriptNodes.set(key, entry);
      }
      entry.senderLabel.textContent = `${isUser ? "You" : "TheWittySwan assistant"} · ${formatCallTime()}`;
      entry.bubble.textContent = text;
    }
    messages.scrollTop = messages.scrollHeight;
  }

  function setPanelOpen(open) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) startButton.focus();
  }

  function revealMessageForm() {
    if (messageSent) return;
    messageForm.hidden = false;
    messageInput.focus();
    messageForm.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  async function getEmailJsConfig() {
    if (emailJsConfig) return emailJsConfig;
    const response = await fetch("/api/vaani/emailjs-config");
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Email delivery is not configured yet.");
    emailJsConfig = result;
    return emailJsConfig;
  }

  messageInput.addEventListener("input", () => {
    messageCount.textContent = `${messageInput.value.length} / 200`;
  });

  messageForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = messageNameInput.value.trim();
    const message = messageInput.value.trim();
    if (messageSending || messageSent || !name || name.length > 80 || !message || message.length > 200) return;
    messageSending = true;
    messageSendButton.disabled = true;
    messageStatus.textContent = "Sending…";
    try {
      const emailConfig = await getEmailJsConfig();
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: emailConfig.serviceId,
          template_id: emailConfig.templateId,
          user_id: emailConfig.publicKey,
          template_params: { name, message },
        }),
      });
      if (!response.ok) throw new Error("EmailJS send failed");
      messageSent = true;
      messageForm.hidden = true;
      messageStatus.textContent = "Your message has been sent to Dhawal.";
      addTranscript([{ id: `message-sent-${callSequence}`, text: "Your message has been sent to Dhawal." }], "assistant", { identity: `message-sent-${callSequence}` });
    } catch (error) {
      messageStatus.textContent = error.message || "Could not send your message. Please try again.";
      messageSendButton.disabled = false;
    } finally {
      messageSending = false;
    }
  });

  function finishAtCallLimit() {
    if (callTimer) {
      clearInterval(callTimer);
      callTimer = null;
    }
    addTranscript([{ id: `call-limit-${callSequence}`, text: CALL_LIMIT_NOTICE }], "assistant", { identity: `call-limit-${callSequence}` });
    setStatus("Call limit reached · 2:30");
    if ("speechSynthesis" in window && "SpeechSynthesisUtterance" in window) {
      window.speechSynthesis.cancel();
      const announcement = new SpeechSynthesisUtterance(CALL_LIMIT_NOTICE);
      announcement.lang = "en-IN";
      window.speechSynthesis.speak(announcement);
    }
    void endConversation("Call limit reached · 2:30");
  }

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
    if (callTimer) {
      clearInterval(callTimer);
      callTimer = null;
    }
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

  launcher.addEventListener("click", () => setPanelOpen(panel.hidden));
  minimizeButton.addEventListener("click", () => setPanelOpen(false));
  closeButton.addEventListener("click", async () => {
    if (busy) return;
    if (sessionToken || room) await endConversation("Conversation ended.");
    setPanelOpen(false);
  });

  startButton.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    startButton.disabled = true;
    callStartedAt = Date.now();
    callSequence += 1;
    messageSent = false;
    messageSending = false;
    messageForm.hidden = true;
    messageNameInput.value = "";
    messageInput.value = "";
    messageCount.textContent = "0 / 200";
    messageStatus.textContent = "";
    messageSendButton.disabled = false;
    setStatus("Connecting · allow microphone access when prompted");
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
        const sender = participant?.isLocal ? "user" : "assistant";
        addTranscript(segments, sender, participant);
        if (sender === "user") return;
        assistantTranscript = `${assistantTranscript} ${segments.map((segment) => segment.text || "").join(" ")}`.slice(-500);
        const text = assistantTranscript.toLowerCase();
        const messageOffer = /\byou can leave one message for dhaw[a]?l here\b|\bpass that along for you\b|\bpass your message(?: and (?:your )?(?:email|phone|contact details))? along\b/;
        if (messageOffer.test(text)) revealMessageForm();
        if (navigationHandled) return;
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
        if (sessionToken && !busy) endConversation("Connection ended");
      });
      await room.connect(credentials.url, credentials.token);
      await room.localParticipant.setMicrophoneEnabled(true);
      startButton.hidden = true;
      stopButton.hidden = false;
      setStatus(`Live conversation · ${formatCallTime()}`);
      callTimer = window.setInterval(() => {
        if (Date.now() - callStartedAt >= MAX_CALL_DURATION_MS) {
          finishAtCallLimit();
          return;
        }
        setStatus(`Live conversation · ${formatCallTime()}`);
      }, 1000);
    } catch (error) {
      if (room) room.disconnect();
      room = null;
      if (sessionToken) await requestSession("disconnect", sessionToken).catch(() => {});
      sessionToken = null;
      setStatus(error.message || "Connection failed");
    } finally {
      startButton.disabled = false;
      busy = false;
    }
  });

  stopButton.addEventListener("click", () => endConversation());
  window.addEventListener("pagehide", () => {
    if (room) room.disconnect();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  });
}
