// Fonction serveur de Cogito : comptes (adresse e-mail ou numéro de téléphone + mot de passe)
// pour sauvegarder sa progression et la retrouver sur un autre téléphone.
// Mots de passe : jamais stockés en clair (scrypt + sel). Données : un bloc compressé par compte.
const crypto = require("crypto");
const zlib = require("zlib");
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
const H0 = (s) => crypto.createHash("sha256").update("cogito-acc:" + s).digest("hex").slice(0, 40); // ancien format, sans clé
// Avec COGITO_SECRET : identifiant haché avec une clé secrète (un numéro de téléphone ne peut plus être retrouvé par force brute)
const KEYSEC = process.env.COGITO_SECRET || "";
const H = (s) => (KEYSEC ? crypto.createHmac("sha256", KEYSEC).update("acc:" + s).digest("hex").slice(0, 40) : H0(s));
// Chiffrement des sauvegardes (AES-256-GCM) quand COGITO_SECRET est défini ; les anciennes sauvegardes restent lisibles.
const DKEY = KEYSEC ? crypto.createHash("sha256").update("cogito-data:" + KEYSEC).digest() : null;
function encD(str) { if (!DKEY || typeof str !== "string") return str; const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", DKEY, iv); const ct = Buffer.concat([c.update(str, "utf8"), c.final()]); return "enc1:" + Buffer.concat([iv, c.getAuthTag(), ct]).toString("base64"); }
function decD(str) { if (typeof str !== "string" || !str.startsWith("enc1:")) return str; if (!DKEY) return null; try { const b = Buffer.from(str.slice(5), "base64"), d = crypto.createDecipheriv("aes-256-gcm", DKEY, b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8"); } catch (e) { return null; } }
async function getData(hid) { const x = JSON.parse((await redis(["GET", "cogito:data:" + hid])) || "null"); if (x && typeof x.d === "string") x.d = decD(x.d); return x; }
async function setData(hid, obj) { return redis(["SET", "cogito:data:" + hid, JSON.stringify(Object.assign({}, obj, { d: encD(obj.d) }))]); }
// Un compte créé avec l'ancien format est déplacé vers le nouveau à la première connexion.
async function migrateHid(oldH, newH) {
  if (!KEYSEC || oldH === newH) return;
  await redis(["SET", "cogito:alias:" + oldH, newH]);
  for (const k of ["acc", "data", "parents", "parpush"]) { const v = await redis(["EXISTS", "cogito:" + k + ":" + oldH]); if (v) await redis(["RENAME", "cogito:" + k + ":" + oldH, "cogito:" + k + ":" + newH]); }
  const ts = (await redis(["SMEMBERS", "cogito:parents:" + newH])) || []; for (const t of ts) await redis(["SET", "cogito:par:" + t, newH]);
  if (await redis(["SISMEMBER", "cogito:parhids", oldH])) { await redis(["SREM", "cogito:parhids", oldH]); await redis(["SADD", "cogito:parhids", newH]); }
  const cur = await getData(newH); if (cur && typeof cur.d === "string" && !String(cur.d).startsWith("enc1:")) await setData(newH, cur);
}
async function findAcc(id) { const h = H(id); let acc = JSON.parse((await redis(["GET", "cogito:acc:" + h])) || "null"); if (!acc && KEYSEC) { const o = H0(id); const old = JSON.parse((await redis(["GET", "cogito:acc:" + o])) || "null"); if (old) { await migrateHid(o, h); acc = old; } } return { hid: h, acc }; }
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
  const h = await redis(["GET", "cogito:sess:" + token]); if (!h || !KEYSEC) return h;
  const al = await redis(["GET", "cogito:alias:" + h]); return al || h; // compte déplacé vers le nouvel identifiant
}
async function newSession(hid) {
  const tok = rnd(32);
  await redis(["SET", "cogito:sess:" + tok, hid, "EX", String(180 * 86400)]);
  return tok;
}

async function prefOk(pid, want) {
  const raw = await redis(["HGET", "cogito:parpref", pid]); if (!raw) return true;
  try { const p = JSON.parse(raw); return p[want] !== 0; } catch (e) { return true; }
}
// Lit la sauvegarde de l'élève (déjà sur le serveur) : aucune donnée en plus n'est stockée.
function readSave(raw) {
  try { const d = JSON.parse(raw || "null"); if (!d || typeof d.d !== "string") return null; d.d = decD(d.d); if (typeof d.d !== "string") return null;
    if (d.d.startsWith("js:")) return JSON.parse(d.d.slice(3));
    if (d.d.startsWith("gz:")) return JSON.parse(zlib.gunzipSync(Buffer.from(d.d.slice(3), "base64")).toString("utf8"));
  } catch (e) { /* sauvegarde illisible */ }
  return null;
}
// Ce que voit un parent : un résumé limité (notes, devoirs, emploi du temps, temps de travail, chapitres),
// jamais les cours importés, les réponses détaillées, les échanges avec l'IA ni les jetons de connexion.
function parentView(raw) {
  const S = readSave(raw); if (!S) return null;
  const V = {}; ["v", "nom", "niv", "voie", "serie", "mats", "moy", "notes", "devoirs", "act", "xpd", "xp", "rv", "pose", "ph", "hist", "sor", "chap", "tests", "edt", "lockForce", "pnPeriods", "pnPerSel", "chs", "start", "t0", "pet"].forEach((k) => { if (S[k] !== undefined) V[k] = S[k]; });
  V.cours = (S.cours || []).map((c) => ({ id: c.id, s: c.s, t: c.t, d: c.d, res: c.res ? { note: c.res.note } : null, plan: (c.plan || []).map((k) => ({ type: k.type, d: k.d, done: k.done })) }));
  V.fautes = (S.fautes || []).map((f) => ({ s: f.s, t: f.t }));
  V.devCor = {}; Object.entries(S.devCor || {}).forEach(([k, v]) => { V.devCor[k] = { t: v && v.t }; });
  return "js:" + JSON.stringify(V);
}
const parisNow = () => { const f = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false }).formatToParts(new Date()); const g = (t) => (f.find((x) => x.type === t) || {}).value; return { h: Number(g("hour")), day: `${g("year")}-${g("month")}-${g("day")}` }; };
const nextDay = (d) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); };
const cut = (t, n) => { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1) + "…" : t; };
// Le soir (vers 19 h, heure de Paris) : rappel aux parents des devoirs et contrôles du lendemain.
async function eveningRound(host, test) {
  const P = parisNow(); if (!test && (P.h < 18 || P.h > 21)) return { ok: true, skipped: "pas l'heure" };
  if (!test) { const lk = await redis(["SET", "cogito:eve:" + P.day, "1", "NX", "EX", "86400"]); if (lk === null) return { ok: true, skipped: "déjà envoyé aujourd'hui" }; }
  const tm = nextDay(P.day); const hids = (await redis(["SMEMBERS", "cogito:parhids"])) || []; let sent = 0, kids = 0;
  for (const hid of hids) {
    const pids = (await redis(["SMEMBERS", "cogito:parpush:" + hid])) || []; if (!pids.length) continue;
    const S = readSave(await redis(["GET", "cogito:data:" + hid])); if (!S) continue;
    const nom = cut(S.nom || "Votre enfant", 24);
    const dv = (S.devoirs || []).filter((d) => d && d.d === tm);
    const ctl = (S.cours || []).filter((c) => c && c.d === tm && !c.res);
    // évaluations dans 3 jours (alerte « eval »)
    const j3 = nextDay(nextDay(tm));
    const ev3 = [...(S.cours || []).filter((c) => c && c.d === j3 && !c.res).map((c) => { const pl = (c.plan || []).filter((k) => k.type !== "flash"); return { s: c.s, r: pl.length ? Math.round(pl.filter((k) => k.done).length / pl.length * 100) : null }; }), ...(S.devoirs || []).filter((d) => d && d.ctrl && d.d === j3).map((d) => ({ s: d.s, r: null }))];
    const ev3u = ev3.filter((x, i) => ev3.findIndex((y) => y.s === x.s) === i);
    if (ev3u.length) {
      const m3 = { title: `📅 Dans 3 jours : évaluation de ${ev3u.slice(0, 2).map((x) => x.s).join(" et ")}`, body: ev3u[0].r != null ? (ev3u[0].r >= 70 ? `${nom} a déjà fait ${ev3u[0].r} % de son programme de révision dans Cogito. Bien parti !` : ev3u[0].r > 0 ? `${nom} a fait ${ev3u[0].r} % de son programme de révision dans Cogito. Il reste 3 jours pour finir.` : `${nom} n'a pas encore commencé son programme de révision dans Cogito. C'est le bon moment.`) : `C'est le bon moment pour que ${nom} commence à réviser. Il peut créer son programme de révision dans Cogito.`, tag: "cogito-par-eval", url: "/app.html" };
      for (const pid of pids) { try { if (!(await prefOk(pid, "eval"))) continue; if (await PUSH.sendTo(pid, m3, host, 20)) sent++; } catch (e) {} }
    }
    if (!dv.length && !ctl.length) continue; kids++;
    const first = (S.edt || []).filter((l) => l && l.d === tm && !l.annule).sort((a, b) => (a.h0 < b.h0 ? -1 : 1))[0];
    const firstTxt = first ? ` Premier cours demain à ${String(first.h0).replace(":", "h")}.` : "";
    const todo = dv.filter((d) => !d.done), ctlS = [...new Set(ctl.map((c) => c.s).concat(dv.filter((d) => d.ctrl).map((d) => d.s)))];
    let title, body;
    if (ctlS.length) { title = `📝 Demain, ${nom} a un contrôle de ${ctlS.slice(0, 2).join(" et ")}`; body = (todo.length ? `Et ${todo.length} devoir${todo.length > 1 ? "s" : ""} à rendre. ` : "") + `Avez-vous vu avec ${nom} où en sont ses révisions ? Il reste ce soir pour s'entraîner dans Cogito.`; }
    else if (todo.length) { title = `📘 Pour demain, ${nom} a ${todo.length} devoir${todo.length > 1 ? "s" : ""}`; body = cut(todo.slice(0, 3).map((d) => `${d.s} : ${cut(d.t, 50)}`).join(" · "), 150) + ` — avez-vous vérifié que c'est fait ?`; }
    else { if (await redis(["EXISTS", "cogito:pev:" + hid + ":alldone"])) continue; title = `✅ ${nom} a fini ses devoirs pour demain`; body = `Les ${dv.length} devoir${dv.length > 1 ? "s sont cochés" : " est coché"} comme faits dans Cogito.`; }
    if (firstTxt && body.length < 150) body += firstTxt;
    const msg = { title, body, tag: "cogito-par-eve", url: "/app.html" };
    for (const pid of pids) { try { if (!(await prefOk(pid, "eve"))) continue; if (await PUSH.sendTo(pid, msg, host, 20)) sent++; } catch (e) {} }
  }
  return { ok: true, kids, sent };
}

module.exports = async (req, res) => {
  if (!RURL || !RTOK) return send(res, 503, { error: "Les comptes ne sont pas encore activés sur ce site.", setup: true });
  if (req.method === "GET" && req.query && req.query.cron === "eve") {
    if (!PUSH) return send(res, 200, { ok: true, sent: 0 });
    try { return send(res, 200, await eveningRound(req.headers.host, false)); } catch (e) { return send(res, 500, { error: String((e && e.message) || e).slice(0, 120) }); }
  }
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
      if (b.minor && !b.parentConsent) return send(res, 400, { error: "Tu as moins de 15 ans : un parent doit d’abord donner son accord." });
      const hid = H(n.id);
      if ((await redis(["EXISTS", "cogito:acc:" + hid])) || (KEYSEC && (await redis(["EXISTS", "cogito:acc:" + H0(n.id)])))) return send(res, 409, { error: "Un compte existe déjà avec cet identifiant. Connecte-toi." });
      const salt = rnd(16), hash = await scrypt(pw, salt);
      const rec = rnd(9).replace(/[-_]/g, "x").slice(0, 12).toUpperCase(), rsalt = rnd(16), rhash = await scrypt(rec, rsalt);
      await redis(["SET", "cogito:acc:" + hid, JSON.stringify({ salt, hash, rsalt, rhash, kind: n.kind, created: now, pc: b.minor ? now : undefined })]); await redis(["INCR", "cogito:st:accounts"]);
      if (typeof b.data === "string" && b.data.length <= MAX_DATA) await setData(hid, { d: b.data, t: now, rev: 1 });
      return send(res, 200, { ok: true, token: await newSession(hid), recovery: rec.match(/.{1,4}/g).join("-"), rev: 1, t: now });
    }
    // --- Se connecter (récupère la sauvegarde) ---
    if (mode === "login") {
      const n = normId(b.id); if (!n) return send(res, 400, { error: "Identifiant invalide." });
      const hid = H(n.id);
      const tries = await redis(["INCR", "cogito:try:" + hid]); if (tries === 1) await redis(["EXPIRE", "cogito:try:" + hid, "900"]);
      if (tries > 8) return send(res, 429, { error: "Trop d’essais. Réessaie dans 15 minutes." });
      const { acc } = await findAcc(n.id);
      if (!acc || !same(await scrypt(String(b.password || ""), acc.salt), acc.hash)) return send(res, 401, { error: "Identifiant ou mot de passe incorrect." });
      await redis(["DEL", "cogito:try:" + hid]);
      const data = await getData(hid);
      return send(res, 200, { ok: true, token: await newSession(hid), data: data ? data.d : null, rev: data ? data.rev : 0, t: data ? data.t : 0 });
    }
    // --- Mot de passe oublié : code de secours ---
    if (mode === "reset") {
      const n = normId(b.id); if (!n) return send(res, 400, { error: "Identifiant invalide." });
      const hid = H(n.id);
      const tries = await redis(["INCR", "cogito:try:" + hid]); if (tries === 1) await redis(["EXPIRE", "cogito:try:" + hid, "900"]);
      if (tries > 8) return send(res, 429, { error: "Trop d’essais. Réessaie dans 15 minutes." });
      const { acc } = await findAcc(n.id);
      const code = String(b.recovery || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!acc || !same(await scrypt(code, acc.rsalt), acc.rhash)) return send(res, 401, { error: "Code de secours incorrect." });
      const pw = String(b.password || ""); if (pw.length < 8) return send(res, 400, { error: "Ton nouveau mot de passe doit faire au moins 8 caractères." });
      acc.salt = rnd(16); acc.hash = await scrypt(pw, acc.salt);
      await redis(["SET", "cogito:acc:" + hid, JSON.stringify(acc)]); await redis(["DEL", "cogito:try:" + hid]);
      const data = await getData(hid);
      return send(res, 200, { ok: true, token: await newSession(hid), data: data ? data.d : null, rev: data ? data.rev : 0, t: data ? data.t : 0 });
    }
    // --- Espace parent : le parent relie son téléphone avec un code donné par l’élève ---
    if (mode === "psub") {
      const ptok = String(b.ptoken || ""); if (!/^[A-Za-z0-9_-]{30,60}$/.test(ptok)) return send(res, 401, { error: "Lien parent invalide." });
      const phid = await redis(["GET", "cogito:par:" + ptok]); if (!phid) return send(res, 401, { error: "Accès retiré.", unlinked: true });
      if (!PUSH || typeof b.endpoint !== "string" || !/^https:\/\//.test(b.endpoint)) return send(res, 400, { error: "Abonnement invalide" });
      const pid = PUSH.subId(b.endpoint);
      if (b.off) { await redis(["SREM", "cogito:parpush:" + phid, pid]); if (!(await redis(["SCARD", "cogito:parpush:" + phid]))) await redis(["SREM", "cogito:parhids", phid]); }
      else { await redis(["SADD", "cogito:parpush:" + phid, pid]); await redis(["SADD", "cogito:parhids", phid]); }
      const pr = b.prefs && typeof b.prefs === "object" ? b.prefs : null;
      if (pr) await redis(["HSET", "cogito:parpref", pid, JSON.stringify({ act: pr.act ? 1 : 0, note: pr.note ? 1 : 0, eve: pr.eve ? 1 : 0, eval: pr.eval === 0 ? 0 : 1 })]);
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
      const rawp = await redis(["GET", "cogito:data:" + phid]); const data = JSON.parse(rawp || "null");
      return send(res, 200, { ok: true, ptoken: ptok, data: data ? parentView(rawp) : null, t: data ? data.t : 0 });
    }
    // --- Sauvegarder / charger / se déconnecter / supprimer ---
    const hid = await session(b.token);
    if (!hid) return send(res, 401, { error: "Ta session a expiré : reconnecte-toi.", expired: true });
    if (mode === "save") {
      if (typeof b.data !== "string" || b.data.length > MAX_DATA) return send(res, 413, { error: "Sauvegarde trop lourde." });
      const cur = await getData(hid);
      if (cur && Number(b.base) < cur.rev && !b.force) return send(res, 409, { conflict: true, data: cur.d, rev: cur.rev, t: cur.t });
      const rev = (cur ? cur.rev : 0) + 1;
      await setData(hid, { d: b.data, t: now, rev });
      return send(res, 200, { ok: true, rev, t: now });
    }
    if (mode === "load") {
      const data = await getData(hid);
      return send(res, 200, { ok: true, data: data ? data.d : null, rev: data ? data.rev : 0, t: data ? data.t : 0 });
    }
    if (mode === "pcode") {
      const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let code = ""; const by = crypto.randomBytes(8); for (let i = 0; i < 8; i++) code += A[by[i] % A.length];
      await redis(["SET", "cogito:pcode:" + code, hid, "EX", "1800"]);
      const n = await redis(["SCARD", "cogito:parents:" + hid]);
      return send(res, 200, { ok: true, code: code.slice(0, 4) + "-" + code.slice(4), parents: n || 0 });
    }
    if (mode === "pevent") {
      const k = String(b.k || ""); if (!["open", "leave", "quit", "done", "note", "alldone"].includes(k)) return send(res, 400, { error: "Événement inconnu" });
      const pids = (await redis(["SMEMBERS", "cogito:parpush:" + hid])) || [];
      if (!pids.length || !PUSH) return send(res, 200, { ok: true, sent: 0 });
      const gap = { open: 2400, leave: 600, quit: 300, done: 60, note: 20, alldone: 43200 }[k];
      const okk = await redis(["SET", "cogito:pev:" + hid + ":" + k, "1", "NX", "EX", String(gap)]); if (!okk) return send(res, 200, { ok: true, sent: 0, throttled: true });
      const nom = String(b.nom || "Votre enfant").slice(0, 24), min = Math.max(0, Math.min(600, Math.round(Number(b.min) || 0))), det = String(b.det || "").slice(0, 80);
      const msg = { open: { title: `📚 ${nom} a ouvert Cogito`, body: det || "Une séance de révision commence peut-être." }, leave: { title: `👋 ${nom} a quitté Cogito`, body: (min ? `Après ${min} min dans l’appli.` : "") + (det ? " " + det : "") }, quit: { title: `⚠️ ${nom} a quitté une séance en cours`, body: det || "Il est sorti de l’appli pendant une séance de révision." }, done: { title: `✅ ${nom} a terminé une séance`, body: det || "Séance validée." }, alldone: { title: `🌟 ${nom} a fait tous ses devoirs pour demain`, body: `Tout est fait et envoyé dans Cogito. Vous pouvez souffler : ${nom} travaille très bien, vous pouvez être fiers.` }, note: { title: (Number(b.n) > 1 ? `📝 ${Math.min(30, Number(b.n))} nouvelles notes pour ${nom}` : `📝 Nouvelle note pour ${nom}`), body: det || "Une nouvelle note est arrivée sur Pronote." } }[k];
      msg.tag = "cogito-par-" + k; msg.url = "/app.html";
      const want = k === "note" ? "note" : k === "alldone" ? "eve" : "act";
      let sent = 0; for (const pid of pids) { try { if (!(await prefOk(pid, want))) continue; if (await PUSH.sendTo(pid, msg, host, 20)) sent++; } catch (e) {} }
      return send(res, 200, { ok: true, sent });
    }
    if (mode === "pcount") return send(res, 200, { ok: true, parents: (await redis(["SCARD", "cogito:parents:" + hid])) || 0 });
    if (mode === "punlink") {
      const ts = (await redis(["SMEMBERS", "cogito:parents:" + hid])) || [];
      for (const t of ts) await redis(["DEL", "cogito:par:" + t]);
      await redis(["DEL", "cogito:parents:" + hid]); await redis(["DEL", "cogito:parpush:" + hid]); await redis(["SREM", "cogito:parhids", hid]);
      return send(res, 200, { ok: true });
    }
    if (mode === "logout") { await redis(["DEL", "cogito:sess:" + b.token]); return send(res, 200, { ok: true }); }
    if (mode === "delete") {
      const acc = JSON.parse((await redis(["GET", "cogito:acc:" + hid])) || "null");
      if (!acc || !same(await scrypt(String(b.password || ""), acc.salt), acc.hash)) return send(res, 401, { error: "Mot de passe incorrect." });
      const ts = (await redis(["SMEMBERS", "cogito:parents:" + hid])) || []; for (const t of ts) await redis(["DEL", "cogito:par:" + t]); await redis(["DEL", "cogito:parents:" + hid]); await redis(["DEL", "cogito:parpush:" + hid]); await redis(["SREM", "cogito:parhids", hid]);
      await redis(["DEL", "cogito:acc:" + hid]); await redis(["DEL", "cogito:data:" + hid]); await redis(["DECR", "cogito:st:accounts"]); await redis(["DEL", "cogito:sess:" + b.token]);
      return send(res, 200, { ok: true });
    }
    return send(res, 400, { error: "Mode inconnu" });
  } catch (e) {
    return send(res, 500, { error: "Le serveur des comptes ne répond pas. Réessaie dans un instant.", detail: String((e && e.message) || e).slice(0, 120) });
  }
};
module.exports.eveningRound = eveningRound;
