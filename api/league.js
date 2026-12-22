// Fonction serveur de Cogito : ligue de la semaine entre amis (code à partager).
// On ne garde que le prénom choisi par l'élève, son niveau, son apparence et ses ✦ de la semaine.
// Rien d'autre : ni notes, ni établissement, ni identifiant du téléphone (il est haché).
const crypto = require("crypto");
const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || (Object.entries(process.env).find(([k]) => /(KV_REST_API_URL|REDIS_REST_URL)$/.test(k)) || [])[1];
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || (Object.entries(process.env).find(([k]) => /(KV_REST_API_TOKEN|REDIS_REST_TOKEN)$/.test(k) && !/READ_ONLY/.test(k)) || [])[1];
const hits = new Map();
let PUSH = null; try { PUSH = require("./push.js"); } catch (e) { PUSH = null; }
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

async function members(code) {
  const all = (await redis(["HGETALL", "cogito:lg:" + code])) || [];
  const out = [];
  for (let i = 0; i < all.length; i += 2) { try { out.push([all[i], JSON.parse(all[i + 1])]); } catch (e) { /* */ } }
  return out;
}
// Fin de semaine : on désigne le gagnant une seule fois, on lui ajoute un trophée et on prévient tout le monde
async function closeWeek(code, host) {
  const wk = weekId(), prev = weekId(new Date(Date.now() - 7 * 864e5));
  const metaKey = "cogito:lgm:" + code;
  let meta = {}; try { meta = JSON.parse((await redis(["GET", metaKey])) || "{}"); } catch (e) { meta = {}; }
  if (meta.closed === wk) return meta;
  const lock = await redis(["SET", metaKey + ":lock", "1", "NX", "EX", "30"]); if (lock === null) return meta;
  const ms = await members(code);
  const ranked = ms.map(([id, m]) => ({ id, m, xp: (m.w && m.w[prev]) || 0 })).filter((x) => x.xp > 0).sort((a, b) => b.xp - a.xp);
  meta.closed = wk;
  if (ranked.length) {
    const win = ranked[0]; win.m.wins = (win.m.wins || 0) + 1;
    await redis(["HSET", "cogito:lg:" + code, win.id, JSON.stringify(win.m)]);
    meta.last = { week: prev, podium: ranked.slice(0, 3).map((x) => ({ name: x.m.name, xp: x.xp, st: x.m.st || 0, skin: x.m.skin || null, c: x.m.c || 0, pet: x.m.pet || "l", ph: x.m.ph || "", pose: x.m.pose || "", id: x.id })) };
    if (PUSH) for (const x of ms) { const [id, m] = x; if (!m.p) continue; try { await PUSH.sendTo(m.p, id === win.id ? { title: "🏆 Tu as gagné la ligue de la semaine !", body: `Bravo ${m.name} : ${win.xp} ✦. Nouvelle semaine, défends ton titre !` } : { title: `🏆 ${win.m.name} a gagné la ligue`, body: "Nouvelle semaine : tout le monde repart à zéro. C’est ton tour ?" }, host); } catch (e) { /* */ } }
  }
  await redis(["SET", metaKey, JSON.stringify(meta)]); await redis(["EXPIRE", metaKey, String(120 * 86400)]); await redis(["DEL", metaKey + ":lock"]);
  return meta;
}
async function board(code, me, host) {
  const wk = weekId();
  const meta = await closeWeek(code, host);
  const rows = (await members(code)).map(([id, m]) => ({ name: m.name, st: m.st || 0, skin: m.skin || null, c: m.c || 0, pet: m.pet || "l", tot: m.tot || 0, xp: (m.w && m.w[wk]) || 0, wins: m.wins || 0, ph: m.ph || "", pose: m.pose || "", me: id === me }));
  rows.sort((a, b) => b.xp - a.xp);
  const last = meta.last ? { week: meta.last.week, podium: meta.last.podium.map((x) => ({ name: x.name, xp: x.xp, st: x.st, skin: x.skin, c: x.c, pet: x.pet || "l", ph: x.ph || "", pose: x.pose || "", me: x.id === me })) } : null;
  return { code, week: wk, rows, last };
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
  const prof = { name: clean(b.name, 16) || "Élève", st: Math.max(0, Math.min(6, Number(b.st) || 0)), skin: clean(b.skin, 12) || null, c: Math.max(0, Math.min(7, Number(b.c) || 0)), pet: b.pet === "l" ? "l" : "d", tot: Math.max(0, Math.min(1000000, Math.round(Number(b.tot) || 0))) };
  const xp = Math.max(0, Math.min(20000, Math.round(Number(b.xp) || 0)));
  const pose = ["happy", "cheer", "cool", "wink", "angry", "roar"].includes(b.pose) ? b.pose : "";
  const ph = typeof b.ph === "string" && b.ph.length <= 16000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.ph) ? b.ph : (b.ph === "" ? "" : undefined);
  const wk = weekId();
  const pid = PUSH && typeof b.endpoint === "string" && /^https:\/\//.test(b.endpoint) ? PUSH.subId(b.endpoint) : null;
  const upsert = async (code) => {
    const key = "cogito:lg:" + code;
    const old = await redis(["HGET", key, me]); let m = {}; try { m = JSON.parse(old || "{}"); } catch (e) { m = {}; }
    const before = (m.w && m.w[wk]) || 0;
    const w = Object.assign({}, m.w || {}); w[wk] = Math.max(w[wk] || 0, xp);
    for (const k of Object.keys(w)) if (k < weekId(new Date(Date.now() - 15 * 864e5))) delete w[k];
    await redis(["HSET", key, me, JSON.stringify(Object.assign({}, prof, { w, wins: m.wins || 0, p: pid || m.p || null, ph: ph === undefined ? (m.ph || "") : ph, pose }))]);
    await redis(["EXPIRE", key, String(120 * 86400)]);
    // Dépassement en direct : on prévient l'ami qui vient de se faire doubler (au plus une fois par heure et par ami)
    const after = w[wk];
    if (PUSH && after > before) {
      const ms = await members(code);
      const ranked = ms.map(([id, x]) => ({ id, x, xp: (x.w && x.w[wk]) || 0 })).sort((a, c) => c.xp - a.xp);
      const myRank = ranked.findIndex((r) => r.id === me) + 1;
      for (const r of ranked) {
        if (r.id === me || !r.x.p || !(r.xp >= before && r.xp < after) || r.xp === 0) continue;
        const k = `cogito:ov:${code}:${r.id}:${me}`;
        if ((await redis(["SET", k, "1", "NX", "EX", "3600"])) === null) continue;
        const theirRank = ranked.findIndex((q) => q.id === r.id) + 1;
        try { await PUSH.sendTo(r.x.p, { title: `⚡ ${prof.name} vient de te dépasser !`, body: `Tu passes ${theirRank}${theirRank === 1 ? "er" : "e"} de ta ligue, à ${after - r.xp} ✦ de ${prof.name}. Rattrape-le 💪` }, host); } catch (e) { /* */ }
      }
      return myRank;
    }
    return 0;
  };
  try {
    const mode = String(b.mode || "");
    if (mode === "create") {
      let code = newCode(); for (let i = 0; i < 5 && (await redis(["EXISTS", "cogito:lg:" + code])); i++) code = newCode();
      await upsert(code); return send(res, 200, { ok: true, board: await board(code, me, host) });
    }
    if (mode === "join") {
      const code = clean(b.code, 8).toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!(await redis(["EXISTS", "cogito:lg:" + code]))) return send(res, 404, { error: "Ce code de ligue n’existe pas. Vérifie-le avec ton ami." });
      if ((await redis(["HLEN", "cogito:lg:" + code])) >= 40) return send(res, 409, { error: "Cette ligue est pleine (40 joueurs)." });
      await upsert(code); return send(res, 200, { ok: true, board: await board(code, me, host) });
    }
    if (mode === "sync") {
      const codes = (Array.isArray(b.codes) ? b.codes : []).map((c) => clean(c, 8).toUpperCase()).filter(Boolean).slice(0, 3);
      const out = [];
      for (const code of codes) { if (await redis(["EXISTS", "cogito:lg:" + code])) { await upsert(code); out.push(await board(code, me, host)); } }
      return send(res, 200, { ok: true, boards: out });
    }
    if (mode === "leave") { const code = clean(b.code, 8).toUpperCase(); await redis(["HDEL", "cogito:lg:" + code, me]); return send(res, 200, { ok: true }); }
    return send(res, 400, { error: "Mode inconnu" });
  } catch (e) { return send(res, 500, { error: "La ligue ne répond pas pour le moment.", detail: String((e && e.message) || e).slice(0, 120) }); }
};
