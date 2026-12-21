// Fonction serveur de Cogito : rappels (notifications) envoyés une fois par jour.
// Les abonnements sont gardés dans une base Upstash Redis (gratuite) reliée au projet Vercel.
// Aucune donnée scolaire ici : seulement l'adresse d'abonnement anonyme du téléphone.
// Le texte de la notification est préparé par l'appli sur le téléphone de l'élève (rien n'est envoyé dans la notification).
const crypto = require("crypto");

const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const b64u = (buf) => Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const hash = (s) => crypto.createHash("sha256").update(String(s)).digest("hex").slice(0, 32);

async function redis(cmd) {
  const r = await fetch(RURL, { method: "POST", headers: { Authorization: "Bearer " + RTOK, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

// Clés VAPID : créées une seule fois puis gardées dans la base (jamais dans GitHub).
async function vapid() {
  const saved = await redis(["GET", "cogito:vapid"]);
  if (saved) return JSON.parse(saved);
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const jwk = privateKey.export({ format: "jwk" });
  const pub = publicKey.export({ format: "jwk" });
  const raw = Buffer.concat([Buffer.from([4]), Buffer.from(pub.x, "base64url"), Buffer.from(pub.y, "base64url")]);
  const keys = { pub: b64u(raw), jwk };
  const ok = await redis(["SET", "cogito:vapid", JSON.stringify(keys), "NX"]);
  if (ok === null) return JSON.parse(await redis(["GET", "cogito:vapid"]));
  return keys;
}

function jwt(aud, keys, subject) {
  const head = b64u(JSON.stringify({ typ: "JWT", alg: "ES256" }));
  const body = b64u(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject }));
  const key = crypto.createPrivateKey({ key: keys.jwk, format: "jwk" });
  const sig = crypto.sign("sha256", Buffer.from(head + "." + body), { key, dsaEncoding: "ieee-p1363" });
  return head + "." + body + "." + b64u(sig);
}

// Notification sans contenu : le téléphone affiche le message préparé par l'appli.
async function sendPush(sub, keys, subject) {
  const aud = new URL(sub.endpoint).origin;
  const r = await fetch(sub.endpoint, {
    method: "POST",
    headers: { TTL: "43200", Urgency: "normal", Authorization: `vapid t=${jwt(aud, keys, subject)}, k=${keys.pub}`, "Content-Length": "0" },
  });
  return r.status;
}

const send = (res, code, body) => { res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); res.status(code).send(JSON.stringify(body)); };
const hits = new Map();

module.exports = async (req, res) => {
  if (!RURL || !RTOK) return send(res, 503, { error: "Les rappels ne sont pas encore installés sur ce site (base Upstash à relier dans Vercel).", setup: true });
  const host = req.headers.host;
  const subject = "https://" + host;
  try {
    // 1. Clé publique pour l'abonnement
    if (req.method === "GET" && req.query && req.query.key) { const k = await vapid(); return send(res, 200, { publicKey: k.pub }); }

    // 2. Envoi quotidien (Vercel Cron), une seule fois par jour
    if (req.method === "GET" && req.query && req.query.cron) {
      const ua = String(req.headers["user-agent"] || "");
      const okAuth = process.env.CRON_SECRET ? req.headers.authorization === "Bearer " + process.env.CRON_SECRET : /vercel-cron/i.test(ua);
      if (!okAuth) return send(res, 403, { error: "Réservé au rappel automatique" });
      const today = new Date().toISOString().slice(0, 10);
      const first = await redis(["SET", "cogito:run:" + today, "1", "NX", "EX", "172800"]);
      if (first === null) return send(res, 200, { ok: true, skipped: "déjà envoyé aujourd'hui" });
      const keys = await vapid();
      const all = (await redis(["HGETALL", "cogito:subs"])) || [];
      let sent = 0, removed = 0;
      for (let i = 0; i < all.length; i += 2) {
        let sub; try { sub = JSON.parse(all[i + 1]); } catch (e) { continue; }
        try {
          const st = await sendPush(sub, keys, subject);
          if (st === 404 || st === 410) { await redis(["HDEL", "cogito:subs", all[i]]); removed++; } else if (st < 300) sent++;
        } catch (e) { /* abonné suivant */ }
      }
      return send(res, 200, { ok: true, sent, removed });
    }

    if (req.method !== "POST") return send(res, 405, { error: "Méthode non autorisée" });
    const origin = req.headers.origin;
    if (origin) { try { if (new URL(origin).host !== host) return send(res, 403, { error: "Origine refusée" }); } catch (e) { return send(res, 403, { error: "Origine refusée" }); } }
    const ip = String(req.headers["x-forwarded-for"] || "?").split(",")[0].trim();
    const now = Date.now(); const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
    if (recent.length >= 10) return send(res, 429, { error: "Trop de demandes, réessaie dans une minute." });
    recent.push(now); hits.set(ip, recent);

    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const sub = body.sub;
    if (!sub || typeof sub.endpoint !== "string" || !/^https:\/\//.test(sub.endpoint) || sub.endpoint.length > 1000) return send(res, 400, { error: "Abonnement invalide" });
    const id = hash(sub.endpoint);

    // 3. Désabonnement
    if (body.off) { await redis(["HDEL", "cogito:subs", id]); return send(res, 200, { ok: true }); }

    // 4. Abonnement (+ notification d'essai)
    const clean = { endpoint: sub.endpoint, keys: sub.keys || {} };
    await redis(["HSET", "cogito:subs", id, JSON.stringify(clean)]);
    let test = null;
    if (body.test) { try { test = await sendPush(clean, await vapid(), subject); } catch (e) { test = "erreur"; } }
    return send(res, 200, { ok: true, test });
  } catch (e) {
    return send(res, 500, { error: "Rappels indisponibles pour le moment.", detail: String((e && e.message) || e).slice(0, 160) });
  }
};
