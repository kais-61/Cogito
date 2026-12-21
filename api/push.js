// Fonction serveur de Cogito : notifications au bon moment (série en danger, contrôle à réviser, élève qui décroche).
// Le téléphone envoie seulement des horaires ; le texte de chaque notification est préparé sur le téléphone.
// Les abonnements sont gardés dans une base Upstash Redis (gratuite) reliée au projet Vercel.
// Aucune donnée scolaire ici : seulement l'adresse d'abonnement anonyme du téléphone.
// Le texte de la notification est préparé par l'appli sur le téléphone de l'élève (rien n'est envoyé dans la notification).
const crypto = require("crypto");

const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || (Object.entries(process.env).find(([k]) => /(KV_REST_API_URL|REDIS_REST_URL)$/.test(k)) || [])[1];
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || (Object.entries(process.env).find(([k]) => /(KV_REST_API_TOKEN|REDIS_REST_TOKEN)$/.test(k) && !/READ_ONLY/.test(k)) || [])[1];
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
    // Boîte aux lettres : le téléphone vient chercher le texte d'une notification « en direct » (ligue)
    if (req.method === "GET" && req.query && req.query.inbox) {
      const id = String(req.query.inbox).replace(/[^a-f0-9]/g, "").slice(0, 32);
      const m = await redis(["LPOP", "cogito:inbox:" + id]);
      return send(res, 200, m ? JSON.parse(m) : {});
    }

    // 2. Tournée (toutes les 30 min environ) : on envoie les notifications dont l'heure est passée.
    // Sans risque si quelqu'un l'appelle en boucle : chaque horaire n'est envoyé qu'une fois.
    if (req.method === "GET" && req.query && (req.query.cron || req.query.tick)) {
      const now = Date.now();
      const lock = await redis(["SET", "cogito:ticklock", "1", "NX", "EX", "60"]);
      if (lock === null) return send(res, 200, { ok: true, skipped: "tournée déjà en cours" });
      const keys = await vapid();
      const all = (await redis(["HGETALL", "cogito:subs"])) || [];
      let sent = 0, removed = 0;
      for (let i = 0; i < all.length; i += 2) {
        let rec; try { rec = JSON.parse(all[i + 1]); } catch (e) { continue; }
        const due = (rec.due || []).filter((t) => t <= now && now - t < 6 * 3600e3);
        if (!due.length) {
          if ((rec.due || []).some((t) => now - t >= 6 * 3600e3)) { rec.due = rec.due.filter((t) => now - t < 6 * 3600e3); await redis(["HSET", "cogito:subs", all[i], JSON.stringify(rec)]); }
          continue;
        }
        const day = new Date().toISOString().slice(0, 10);
        if (rec.sentDay !== day) { rec.sentDay = day; rec.nDay = 0; }
        rec.due = (rec.due || []).filter((t) => t > now);
        if ((rec.nDay || 0) < 3) {
          try {
            const st = await sendPush(rec, keys, subject);
            if (st === 404 || st === 410) { await redis(["HDEL", "cogito:subs", all[i]]); removed++; continue; }
            if (st < 300) { sent++; rec.nDay = (rec.nDay || 0) + 1; }
          } catch (e) { /* abonné suivant */ }
        }
        await redis(["HSET", "cogito:subs", all[i], JSON.stringify(rec)]);
      }
      await redis(["DEL", "cogito:ticklock"]);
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

    // 4. Abonnement + horaires des prochaines notifications (au plus 6, dans les 8 jours)
    const old = await redis(["HGET", "cogito:subs", id]);
    let prev = {}; try { prev = JSON.parse(old || "{}"); } catch (e) { prev = {}; }
    const due = Array.isArray(body.due) ? body.due.map(Number).filter((t) => isFinite(t) && t > now - 60000 && t < now + 8 * 864e5).sort((a, b) => a - b).slice(0, 6) : (prev.due || []);
    const rec = { endpoint: sub.endpoint, keys: sub.keys || {}, due, sentDay: prev.sentDay, nDay: prev.nDay };
    await redis(["HSET", "cogito:subs", id, JSON.stringify(rec)]);
    return send(res, 200, { ok: true, n: due.length });
  } catch (e) {
    return send(res, 500, { error: "Rappels indisponibles pour le moment.", detail: String((e && e.message) || e).slice(0, 160) });
  }
};

// Envoie une notification avec un texte précis à un abonné (utilisé par la ligue)
module.exports.sendTo = async function (subId, msg, host, max) {
  if (!RURL || !RTOK || !subId) return false;
  const raw = await redis(["HGET", "cogito:subs", subId]); if (!raw) return false;
  let rec; try { rec = JSON.parse(raw); } catch (e) { return false; }
  const day = new Date().toISOString().slice(0, 10);
  if (rec.sentDay !== day) { rec.sentDay = day; rec.nDay = 0; }
  if ((rec.nDay || 0) >= (max || 5)) return false;
  await redis(["RPUSH", "cogito:inbox:" + subId, JSON.stringify(msg)]); await redis(["EXPIRE", "cogito:inbox:" + subId, "172800"]);
  const st = await sendPush(rec, await vapid(), "https://" + host);
  if (st === 404 || st === 410) { await redis(["HDEL", "cogito:subs", subId]); return false; }
  rec.nDay = (rec.nDay || 0) + 1; await redis(["HSET", "cogito:subs", subId, JSON.stringify(rec)]);
  return st < 300;
};
module.exports.subId = hash;
