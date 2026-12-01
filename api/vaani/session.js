const VAANI_API = "https://api.vaanivoice.ai";

function readField(payload, field) {
  if (!payload || typeof payload !== "object") return undefined;
  if (payload[field] !== undefined) return payload[field];
  return readField(payload.output, field) ?? readField(payload.data, field) ?? readField(payload.result, field);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.AGENT_KEY || process.env.VAANI_API_KEY;
  const agentId = process.env.AGENT_ID || process.env.VAANI_AGENT_ID;
  if (!apiKey || !agentId) {
    return res.status(503).json({ error: "Vaani is not configured on the server yet." });
  }

  const { action, sessionToken } = req.body || {};
  const paths = {
    create: "/api/webrtc/session/create",
    connect: "/api/webrtc/session/connect",
    disconnect: "/api/webrtc/session/disconnect",
  };
  if (!paths[action]) return res.status(400).json({ error: "Unknown Vaani session action." });
  if (action !== "create" && (typeof sessionToken !== "string" || sessionToken.length > 2048)) {
    return res.status(400).json({ error: "A valid session token is required." });
  }

  const body = action === "create"
    ? {
        agent_id: agentId,
        ui_type: "widget",
        grace_period: 45,
        session_ttl: 150,
        initial_message: "You are the voice guide for thewittyswan.space. Help visitors find pages and articles. The site sections are home, netsec, projects, literature, glossary, recommends, and now. If the visitor asks to go to one of these sections, respond with exactly 'Opening [section] now.' using the section's exact lowercase name, then add one brief natural sentence. Do not use that phrase for any other reason. The website will navigate when it hears that exact phrase. If a visitor asks you to pass a message to Dhawal, or you cannot answer their request, say exactly: 'You can leave one message for Dhawal here.' The website will show a form asking for their name and one message of up to 200 characters. Do not ask for their company, context, email, or phone number. Do not say that you have noted, saved, or passed on the message; only the website can confirm it after the visitor submits the form.",
        metadata: { source: "thewittyswan.space" },
      }
    : action === "connect"
      ? { session_token: sessionToken }
      : { session_token: sessionToken, explicit_end: true };

  try {
    const response = await fetch(`${VAANI_API}${paths[action]}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Vaani session request failed", response.status, payload.message || payload.error || "unknown error");
      return res.status(502).json({ error: "Vaani could not start the voice session. Try again shortly." });
    }

    if (action === "create") {
      const token = readField(payload, "session_token");
      if (!token) return res.status(502).json({ error: "Vaani did not return a session token." });
      return res.status(200).json({ sessionToken: token });
    }
    if (action === "connect") {
      const url = readField(payload, "lk_url");
      const token = readField(payload, "lk_token");
      if (!url || !token) return res.status(502).json({ error: "Vaani did not return WebRTC connection details." });
      return res.status(200).json({ url, token });
    }
    return res.status(200).json({ ended: true });
  } catch (error) {
    console.error("Vaani session request error", error.message);
    return res.status(502).json({ error: "Could not reach Vaani. Check your connection and try again." });
  }
}
