// Fonction serveur de Cogito : ligue de la semaine entre amis (code à partager).
// On ne garde que le prénom choisi par l'élève, son niveau, son apparence et ses ✦ de la semaine.
// Rien d'autre : ni notes, ni établissement, ni identifiant du téléphone (il est haché).
const crypto = require("crypto");
const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const hits = new Map();
const H = (s) => crypto.createHash("sha256").update("cogito:" + String(s)).digest("hex").slice(0, 16);
const ALPH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from(crypto.randomBytes(6)).map((b) => ALPH[b % ALPH.length]).join("");
async function redis(cmd) {
  const r = await fetch(RURL, { method: "POST", headers: { Authorization: "Bearer " + RTOK, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
}
// Semaine (lundi → dimanche), heure de Paris approximative
function weekId(d = new Date()) {
  const x = new Date(d.getTime() + 3600e3); const day = (x.getUTCDay() + 6) % 7; x.setUTCDate(x.getUTCDate() - day);
  return x.toISOString().slice(0, 10);
}
const clean = (s, n) => String(s || "").replace(/[<>"'`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
const send = (res, code, body) => { res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.status(code).send(JSON.stringify(body)); };

async function board(code, me) {
  const wk = weekId();
  const all = (await redis(["HGETALL", "cogito:lg:" + code])) || [];
  const rows = [];
  for (let i = 0; i < all.length; i += 2) {
    let m; try { m = JSON.parse(all[i + 1]); } catch (e) { continue; }
    rows.push({ name: m.name, st: m.st || 0, skin: m.skin || null, c: m.c || 0, xp: (m.w && m.w[wk]) || 0, me: all[i] === me });
  }
  rows.sort((a, b) => b.xp - a.xp);
  return { code, week: wk, rows };
}

module.exports = async (req, res) => {
  if (!RURL || !RTOK) return send(res, 503, { error: "La ligue n’est pas encore installée sur ce site.", setup: true });
  if (req.method !== "POST") return send(res, 405, { error: "Méthode non autorisée" });
  const origin = req.headers.origin, host = req.headers.host;
  if (origin) { try { if (new URL(origin).host !== host) return send(res, 403, { error: "Origine refusée" }); } catch (e) { return send(res, 403, { error: "Origine refusée" }); } }
  const ip = String(req.headers["x-forwarded-for"] || "?").split(",")[0].trim();
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 20) return send(res, 429, { error: "Trop de demandes, réessaie dans une minute." });
  recent.push(now); hits.set(ip, recent);

  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const uuid = String(b.uuid || ""); if (!/^[a-z0-9-]{8,64}$/i.test(uuid)) return send(res, 400, { error: "Appareil invalide" });
  const me = H(uuid);
  const prof = { name: clean(b.name, 16) || "Élève", st: Math.max(0, Math.min(5, Number(b.st) || 0)), skin: clean(b.skin, 12) || null, c: Math.max(0, Math.min(7, Number(b.c) || 0)) };
  const xp = Math.max(0, Math.min(20000, Math.round(Number(b.xp) || 0)));
  const wk = weekId();
  const upsert = async (code) => {
    const key = "cogito:lg:" + code;
    const old = await redis(["HGET", key, me]); let m = {}; try { m = JSON.parse(old || "{}"); } catch (e) { m = {}; }
    const w = Object.assign({}, m.w || {}); w[wk] = Math.max(w[wk] || 0, xp);
    for (const k of Object.keys(w)) if (k < weekId(new Date(Date.now() - 15 * 864e5))) delete w[k];
    await redis(["HSET", key, me, JSON.stringify(Object.assign({}, prof, { w }))]);
    await redis(["EXPIRE", key, String(120 * 864e5 / 1000)]);
  };
  try {
    const mode = String(b.mode || "");
    if (mode === "create") {
      let code = newCode(); for (let i = 0; i < 5 && (await redis(["EXISTS", "cogito:lg:" + code])); i++) code = newCode();
      await upsert(code); return send(res, 200, { ok: true, board: await board(code, me) });
    }
    if (mode === "join") {
      const code = clean(b.code, 8).toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!(await redis(["EXISTS", "cogito:lg:" + code]))) return send(res, 404, { error: "Ce code de ligue n’existe pas. Vérifie-le avec ton ami." });
      if ((await redis(["HLEN", "cogito:lg:" + code])) >= 40) return send(res, 409, { error: "Cette ligue est pleine (40 joueurs)." });
      await upsert(code); return send(res, 200, { ok: true, board: await board(code, me) });
    }
    if (mode === "sync") {
      const codes = (Array.isArray(b.codes) ? b.codes : []).map((c) => clean(c, 8).toUpperCase()).filter(Boolean).slice(0, 3);
      const out = [];
      for (const code of codes) { if (await redis(["EXISTS", "cogito:lg:" + code])) { await upsert(code); out.push(await board(code, me)); } }
      return send(res, 200, { ok: true, boards: out });
    }
    if (mode === "leave") { const code = clean(b.code, 8).toUpperCase(); await redis(["HDEL", "cogito:lg:" + code, me]); return send(res, 200, { ok: true }); }
    return send(res, 400, { error: "Mode inconnu" });
  } catch (e) { return send(res, 500, { error: "La ligue ne répond pas pour le moment.", detail: String((e && e.message) || e).slice(0, 120) }); }
};
