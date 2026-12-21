// Fonction serveur de Cogito : comptes (adresse e-mail ou numéro de téléphone + mot de passe)
// pour sauvegarder sa progression et la retrouver sur un autre téléphone.
// Mots de passe : jamais stockés en clair (scrypt + sel). Données : un bloc compressé par compte.
const crypto = require("crypto");
const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || (Object.entries(process.env).find(([k]) => /(KV_REST_API_URL|REDIS_REST_URL)$/.test(k)) || [])[1];
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || (Object.entries(process.env).find(([k]) => /(KV_REST_API_TOKEN|REDIS_REST_TOKEN)$/.test(k) && !/READ_ONLY/.test(k)) || [])[1];
const MAX_DATA = 900000;
let PUSH = null; try { PUSH = require("./push.js"); } catch (e) { PUSH = null; } // ~900 Ko compressés par compte
const hits = new Map();

async function redis(cmd) {
  const r = await fetch(RURL, { method: "POST", headers: { Authorization: "Bearer " + RTOK, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
}
const send = (res, code, body) => { res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.status(code).send(JSON.stringify(body)); };
const H = (s) => crypto.createHash("sha256").update("cogito-acc:" + s).digest("hex").slice(0, 40);
const rnd = (n) => crypto.randomBytes(n).toString("base64url");
const scrypt = (pw, salt) => new Promise((ok, ko) => crypto.scrypt(String(pw), salt, 64, { N: 16384, r: 8, p: 1 }, (e, k) => (e ? ko(e) : ok(k.toString("hex")))));
const same = (a, b) => { const x = Buffer.from(a, "hex"), y = Buffer.from(b, "hex"); return x.length === y.length && crypto.timingSafeEqual(x, y); };

// Identifiant : e-mail (en minuscules) ou numéro de téléphone français normalisé (+33…)
function normId(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/.test(s)) return { id: s, kind: "email" };
  let t = s.replace(/[\s.\-()]/g, "");
  if (/^0[67]\d{8}$/.test(t)) t = "+33" + t.slice(1);
  if (/^\+\d{9,15}$/.test(t)) return { id: t, kind: "tel" };
  return null;
}
async function session(token) {
  if (!/^[A-Za-z0-9_-]{30,60}$/.test(String(token || ""))) return null;
  return redis(["GET", "cogito:sess:" + token]);
}
async function newSession(hid) {
  const tok = rnd(32);
  await redis(["SET", "cogito:sess:" + tok, hid, "EX", String(180 * 86400)]);
  return tok;
}

module.exports = async (req, res) => {
  if (!RURL || !RTOK) return send(res, 503, { error: "Les comptes ne sont pas encore activés sur ce site.", setup: true });
  if (req.method !== "POST") return send(res, 405, { error: "Méthode non autorisée" });
  const origin = req.headers.origin, host = req.headers.host;
  if (origin) { try { if (new URL(origin).host !== host) return send(res, 403, { error: "Origine refusée" }); } catch (e) { return send(res, 403, { error: "Origine refusée" }); } }
  const ip = String(req.headers["x-forwarded-for"] || "?").split(",")[0].trim();
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 30) return send(res, 429, { error: "Trop de demandes, réessaie dans une minute." });
  recent.push(now); hits.set(ip, recent);

  let b; try { b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {}); } catch (e) { return send(res, 400, { error: "Requête invalide" }); }
  const mode = String(b.mode || "");
  try {
    // --- Créer un compte ---
    if (mode === "signup") {
      const n = normId(b.id); if (!n) return send(res, 400, { error: "Entre une adresse e-mail ou un numéro de portable valide." });
      const pw = String(b.password || ""); if (pw.length < 8) return send(res, 400, { error: "Ton mot de passe doit faire au moins 8 caractères." });
      if (!b.consent) return send(res, 400, { error: "Coche la case d’accord pour créer ton compte." });
      const hid = H(n.id);
      if (await redis(["EXISTS", "cogito:acc:" + hid])) return send(res, 409, { error: "Un compte existe déjà avec cet identifiant. Connecte-toi." });
      const salt = rnd(16), hash = await scrypt(pw, salt);
      const rec = rnd(9).replace(/[-_]/g, "x").slice(0, 12).toUpperCase(), rsalt = rnd(16), rhash = await scrypt(rec, rsalt);
      await redis(["SET", "cogito:acc:" + hid, JSON.stringify({ salt, hash, rsalt, rhash, kind: n.kind, created: now })]);
      if (typeof b.data === "string" && b.data.length <= MAX_DATA) await redis(["SET", "cogito:data:" + hid, JSON.stringify({ d: b.data, t: now, rev: 1 })]);
      return send(res, 200, { ok: true, token: await newSession(hid), recovery: rec.match(/.{1,4}/g).join("-"), rev: 1, t: now });
    }
    // --- Se connecter (récupère la sauvegarde) ---
    if (mode === "login") {
      const n = normId(b.id); if (!n) return send(res, 400, { error: "Identifiant invalide." });
      const hid = H(n.id);
      const tries = await redis(["INCR", "cogito:try:" + hid]); if (tries === 1) await redis(["EXPIRE", "cogito:try:" + hid, "900"]);
      if (tries > 8) return send(res, 429, { error: "Trop d’essais. Réessaie dans 15 minutes." });
      const acc = JSON.parse((await redis(["GET", "cogito:acc:" + hid])) || "null");
      if (!acc || !same(await scrypt(String(b.password || ""), acc.salt), acc.hash)) return send(res, 401, { error: "Identifiant ou mot de passe incorrect." });
      await redis(["DEL", "cogito:try:" + hid]);
      const data = JSON.parse((await redis(["GET", "cogito:data:" + hid])) || "null");
      return send(res, 200, { ok: true, token: await newSession(hid), data: data ? data.d : null, rev: data ? data.rev : 0, t: data ? data.t : 0 });
    }
    // --- Mot de passe oublié : code de secours ---
    if (mode === "reset") {
      const n = normId(b.id); if (!n) return send(res, 400, { error: "Identifiant invalide." });
      const hid = H(n.id);
      const tries = await redis(["INCR", "cogito:try:" + hid]); if (tries === 1) await redis(["EXPIRE", "cogito:try:" + hid, "900"]);
      if (tries > 8) return send(res, 429, { error: "Trop d’essais. Réessaie dans 15 minutes." });
      const acc = JSON.parse((await redis(["GET", "cogito:acc:" + hid])) || "null");
      const code = String(b.recovery || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!acc || !same(await scrypt(code, acc.rsalt), acc.rhash)) return send(res, 401, { error: "Code de secours incorrect." });
      const pw = String(b.password || ""); if (pw.length < 8) return send(res, 400, { error: "Ton nouveau mot de passe doit faire au moins 8 caractères." });
      acc.salt = rnd(16); acc.hash = await scrypt(pw, acc.salt);
      await redis(["SET", "cogito:acc:" + hid, JSON.stringify(acc)]); await redis(["DEL", "cogito:try:" + hid]);
      const data = JSON.parse((await redis(["GET", "cogito:data:" + hid])) || "null");
      return send(res, 200, { ok: true, token: await newSession(hid), data: data ? data.d : null, rev: data ? data.rev : 0, t: data ? data.t : 0 });
    }
    // --- Espace parent : le parent relie son téléphone avec un code donné par l’élève ---
    if (mode === "psub") {
      const ptok = String(b.ptoken || ""); if (!/^[A-Za-z0-9_-]{30,60}$/.test(ptok)) return send(res, 401, { error: "Lien parent invalide." });
      const phid = await redis(["GET", "cogito:par:" + ptok]); if (!phid) return send(res, 401, { error: "Accès retiré.", unlinked: true });
      if (!PUSH || typeof b.endpoint !== "string" || !/^https:\/\//.test(b.endpoint)) return send(res, 400, { error: "Abonnement invalide" });
      const pid = PUSH.subId(b.endpoint);
      if (b.off) await redis(["SREM", "cogito:parpush:" + phid, pid]); else await redis(["SADD", "cogito:parpush:" + phid, pid]);
      await redis(["HSET", "cogito:parpid", ptok, pid]);
      return send(res, 200, { ok: true });
    }
    if (mode === "plink" || mode === "pview") {
      const pt = await redis(["INCR", "cogito:ptry:" + ip]); if (pt === 1) await redis(["EXPIRE", "cogito:ptry:" + ip, "900"]);
      if (mode === "plink" && pt > 12) return send(res, 429, { error: "Trop d’essais. Réessaie dans 15 minutes." });
      let phid = null, ptok = String(b.ptoken || "");
      if (mode === "plink") {
        const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (code.length !== 8) return send(res, 400, { error: "Le code fait 8 caractères." });
        phid = await redis(["GET", "cogito:pcode:" + code]);
        if (!phid) return send(res, 404, { error: "Code inconnu ou expiré. Demande un nouveau code à ton enfant." });
        await redis(["DEL", "cogito:pcode:" + code]);
        ptok = rnd(32); await redis(["SET", "cogito:par:" + ptok, phid]); await redis(["SADD", "cogito:parents:" + phid, ptok]);
      } else {
        if (!/^[A-Za-z0-9_-]{30,60}$/.test(ptok)) return send(res, 401, { error: "Lien parent invalide.", unlinked: true });
        phid = await redis(["GET", "cogito:par:" + ptok]);
        if (!phid) return send(res, 401, { error: "Ton enfant a retiré l’accès parent.", unlinked: true });
      }
      const data = JSON.parse((await redis(["GET", "cogito:data:" + phid])) || "null");
      return send(res, 200, { ok: true, ptoken: ptok, data: data ? data.d : null, t: data ? data.t : 0 });
    }
    // --- Sauvegarder / charger / se déconnecter / supprimer ---
    const hid = await session(b.token);
    if (!hid) return send(res, 401, { error: "Ta session a expiré : reconnecte-toi.", expired: true });
    if (mode === "save") {
      if (typeof b.data !== "string" || b.data.length > MAX_DATA) return send(res, 413, { error: "Sauvegarde trop lourde." });
      const cur = JSON.parse((await redis(["GET", "cogito:data:" + hid])) || "null");
      if (cur && Number(b.base) < cur.rev && !b.force) return send(res, 409, { conflict: true, data: cur.d, rev: cur.rev, t: cur.t });
      const rev = (cur ? cur.rev : 0) + 1;
      await redis(["SET", "cogito:data:" + hid, JSON.stringify({ d: b.data, t: now, rev })]);
      return send(res, 200, { ok: true, rev, t: now });
    }
    if (mode === "load") {
      const data = JSON.parse((await redis(["GET", "cogito:data:" + hid])) || "null");
      return send(res, 200, { ok: true, data: data ? data.d : null, rev: data ? data.rev : 0, t: data ? data.t : 0 });
    }
    if (mode === "pcode") {
      const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let code = ""; const by = crypto.randomBytes(8); for (let i = 0; i < 8; i++) code += A[by[i] % A.length];
      await redis(["SET", "cogito:pcode:" + code, hid, "EX", "1800"]);
      const n = await redis(["SCARD", "cogito:parents:" + hid]);
      return send(res, 200, { ok: true, code: code.slice(0, 4) + "-" + code.slice(4), parents: n || 0 });
    }
    if (mode === "pevent") {
      const k = String(b.k || ""); if (!["open", "leave", "quit", "done"].includes(k)) return send(res, 400, { error: "Événement inconnu" });
      const pids = (await redis(["SMEMBERS", "cogito:parpush:" + hid])) || [];
      if (!pids.length || !PUSH) return send(res, 200, { ok: true, sent: 0 });
      const gap = { open: 2400, leave: 600, quit: 300, done: 60 }[k];
      const okk = await redis(["SET", "cogito:pev:" + hid + ":" + k, "1", "NX", "EX", String(gap)]); if (!okk) return send(res, 200, { ok: true, sent: 0, throttled: true });
      const nom = String(b.nom || "Votre enfant").slice(0, 24), min = Math.max(0, Math.min(600, Math.round(Number(b.min) || 0))), det = String(b.det || "").slice(0, 80);
      const msg = { open: { title: `📚 ${nom} a ouvert Cogito`, body: det || "Une séance de révision commence peut-être." }, leave: { title: `👋 ${nom} a quitté Cogito`, body: (min ? `Après ${min} min dans l’appli.` : "") + (det ? " " + det : "") }, quit: { title: `⚠️ ${nom} a quitté une séance en cours`, body: det || "Il est sorti de l’appli pendant une séance de révision." }, done: { title: `✅ ${nom} a terminé une séance`, body: det || "Séance validée." } }[k];
      msg.tag = "cogito-par-" + k; msg.url = "/app.html";
      let sent = 0; for (const pid of pids) { try { if (await PUSH.sendTo(pid, msg, host, 20)) sent++; } catch (e) {} }
      return send(res, 200, { ok: true, sent });
    }
    if (mode === "pcount") return send(res, 200, { ok: true, parents: (await redis(["SCARD", "cogito:parents:" + hid])) || 0 });
    if (mode === "punlink") {
      const ts = (await redis(["SMEMBERS", "cogito:parents:" + hid])) || [];
      for (const t of ts) await redis(["DEL", "cogito:par:" + t]);
      await redis(["DEL", "cogito:parents:" + hid]); await redis(["DEL", "cogito:parpush:" + hid]);
      return send(res, 200, { ok: true });
    }
    if (mode === "logout") { await redis(["DEL", "cogito:sess:" + b.token]); return send(res, 200, { ok: true }); }
    if (mode === "delete") {
      const acc = JSON.parse((await redis(["GET", "cogito:acc:" + hid])) || "null");
      if (!acc || !same(await scrypt(String(b.password || ""), acc.salt), acc.hash)) return send(res, 401, { error: "Mot de passe incorrect." });
      const ts = (await redis(["SMEMBERS", "cogito:parents:" + hid])) || []; for (const t of ts) await redis(["DEL", "cogito:par:" + t]); await redis(["DEL", "cogito:parents:" + hid]);
      await redis(["DEL", "cogito:acc:" + hid]); await redis(["DEL", "cogito:data:" + hid]); await redis(["DEL", "cogito:sess:" + b.token]);
      return send(res, 200, { ok: true });
    }
    return send(res, 400, { error: "Mode inconnu" });
  } catch (e) {
    return send(res, 500, { error: "Le serveur des comptes ne répond pas. Réessaie dans un instant.", detail: String((e && e.message) || e).slice(0, 120) });
  }
};
