// Fonction serveur de Cogito : appelle l'IA avec ta clé secrète (jamais visible dans le site).
const MODEL = process.env.MODEL || "claude-haiku-5-5";
const MAX_PER_MIN = 12;
const hits = new Map();

const SYSTEM = "Tu es l’assistant pédagogique de Cogito, une application de révision utilisée par des élèves de la 3ème à la terminale, souvent mineurs. " +
  "Tu es une IA et tu ne prétends jamais être un humain. Reste strictement dans le cadre scolaire. " +
  "Refuse poliment tout contenu sexuel, violent, dangereux ou inapproprié pour des mineurs. " +
  "Ne demande jamais d’informations personnelles (nom complet, adresse, téléphone, école). " +
  "Si l’élève exprime une détresse ou parle de se faire du mal, encourage-le avec bienveillance à en parler à un adulte de confiance, et ne donne aucun détail dangereux. " +
  "Réponds en français, sauf pour les exercices d’anglais ou d’autres langues. Sois précis, bienveillant et honnête.";

const json = (code, body) => ({
  statusCode: code,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Méthode non autorisée" });

  // Refuse les appels venant d'un autre site
  const origin = event.headers.origin || event.headers.Origin;
  const host = event.headers.host || event.headers.Host;
  if (origin) {
    try { if (new URL(origin).host !== host) return json(403, { error: "Origine refusée" }); }
    catch (e) { return json(403, { error: "Origine refusée" }); }
  }

  // Limite simple par adresse IP (par minute)
  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "inconnu").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= MAX_PER_MIN) return json(429, { error: "Trop de demandes, réessaie dans une minute" });
  recent.push(now);
  hits.set(ip, recent);

  if (!process.env.ANTHROPIC_API_KEY) return json(500, { error: "Clé IA non configurée" });

  let input;
  try { input = JSON.parse(event.body || "{}"); } catch (e) { return json(400, { error: "Requête invalide" }); }
  const prompt = String(input.prompt || "").slice(0, 16000);
  const images = Array.isArray(input.images) ? input.images.slice(0, 4) : [];
  if (!prompt) return json(400, { error: "Demande vide" });

  const content = [];
  for (const d of images) {
    const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(String(d));
    if (!m || m[2].length > 2500000) return json(400, { error: "Image invalide ou trop lourde" });
    content.push({ type: "image", source: { type: "base64", media_type: m[1], data: m[2] } });
  }
  content.push({
    type: "text",
    text: input.json
      ? prompt + "\n\nRéponds uniquement par un objet JSON valide, sans aucun texte autour ni balises."
      : prompt,
  });

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 6000, system: SYSTEM, messages: [{ role: "user", content }] }),
    });
    const data = await r.json();
    if (!r.ok) return json(502, { error: "Erreur IA", detail: (data.error && data.error.message) || r.status });
    const text = (data.content || []).filter((c) => c.type === "text").map((c) => c.text).join("").trim();
    if (!input.json) return json(200, { text });
    try {
      const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
      let obj; try { obj = JSON.parse(cleaned); } catch (e1) { const m = cleaned.match(/\{[\s\S]*\}/); obj = JSON.parse(m ? m[0] : cleaned); }
      return json(200, { json: obj, text });
    } catch (e) { return json(502, { error: "Réponse IA illisible", cut: data.stop_reason === "max_tokens" }); }
  } catch (e) {
    return json(502, { error: "Service IA injoignable" });
  }
};

// ----- Adaptateur Vercel -----
const __handler = exports.handler;
// ----- Garde-fous de dépense : quota par élève et par jour, plafond global par jour -----
const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || (Object.entries(process.env).find(([k]) => /(KV_REST_API_URL|REDIS_REST_URL)$/.test(k)) || [])[1];
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || (Object.entries(process.env).find(([k]) => /(KV_REST_API_TOKEN|REDIS_REST_TOKEN)$/.test(k) && !/READ_ONLY/.test(k)) || [])[1];
const PER_DAY = Number(process.env.AI_PER_DAY || 40);      // demandes IA par élève et par jour
const ALL_DAY = Number(process.env.AI_ALL_DAY || 1500);    // demandes IA par jour pour tout le site
const memQ = new Map();
async function incr(key) {
  if (!RURL || !RTOK) { const v = (memQ.get(key) || 0) + 1; memQ.set(key, v); return v; }
  const r = await fetch(RURL + "/pipeline", { method: "POST", headers: { Authorization: "Bearer " + RTOK, "Content-Type": "application/json" }, body: JSON.stringify([["INCR", key], ["EXPIRE", key, "172800"]]) });
  const j = await r.json(); return Number(j[0] && j[0].result) || 0;
}
module.exports = async (req, res) => {
  if (req.method === "POST") {
    try {
      const day = new Date().toISOString().slice(0, 10);
      const dev = String(req.headers["x-cogito-device"] || "").replace(/[^a-z0-9-]/gi, "").slice(0, 64);
      const ip = String(req.headers["x-forwarded-for"] || "?").split(",")[0].trim();
      const who = dev || "ip:" + ip;
      const n = await incr(`cogito:q:${who}:${day}`);
      if (n > PER_DAY * (dev ? 1 : 3)) { res.setHeader("Content-Type", "application/json"); return res.status(429).send(JSON.stringify({ error: `Tu as utilisé toutes tes aides IA d’aujourd’hui (${PER_DAY}). Reviens demain, tout le reste de Cogito marche sans limite !`, quota: true })); }
      const all = await incr(`cogito:qall:${day}`);
      if (all > ALL_DAY) { res.setHeader("Content-Type", "application/json"); return res.status(429).send(JSON.stringify({ error: "L’IA de Cogito est très demandée aujourd’hui : elle revient demain.", quota: true })); }
    } catch (e) { /* en cas de souci de comptage, on laisse passer */ }
  }
  if (req.method === "GET" && req.query && req.query.ping) { res.setHeader("Cache-Control", "no-store"); return res.status(200).json({ ready: !!process.env.ANTHROPIC_API_KEY, model: MODEL }); }
  const body = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
  const r = await __handler({ httpMethod: req.method, headers: req.headers, body });
  res.status(r.statusCode);
  for (const [k, v] of Object.entries(r.headers || {})) res.setHeader(k, v);
  res.send(r.body);
};
