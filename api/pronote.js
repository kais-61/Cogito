// Fonction serveur de Cogito : connexion à Pronote, comme l'appli Papillon.
// Utilise la bibliothèque non officielle « pawnote » (GPL-3.0), non affiliée à Index Éducation.
// Rien n'est enregistré ici : ni mot de passe, ni note. Le jeton de reconnexion est renvoyé au téléphone de l'élève.
const MAX_PER_MIN = 15;
const hits = new Map();
const json = (code, body) => ({ statusCode: code, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: JSON.stringify(body) });
const strip = (h) => String(h || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+\n/g, "\n").trim();
const iso = (d) => { try { const x = new Date(d); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); } catch (e) { return null; } };

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Méthode non autorisée" });
  const origin = event.headers.origin || event.headers.Origin;
  const host = event.headers.host || event.headers.Host;
  if (origin) { try { if (new URL(origin).host !== host) return json(403, { error: "Origine refusée" }); } catch (e) { return json(403, { error: "Origine refusée" }); } }
  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "inconnu").split(",")[0].trim();
  const now = Date.now(); const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= MAX_PER_MIN) return json(429, { error: "Trop de tentatives, réessaie dans une minute." });
  recent.push(now); hits.set(ip, recent);

  let input; try { input = JSON.parse(event.body || "{}"); } catch (e) { return json(400, { error: "Requête invalide" }); }
  const mode = String(input.mode || "");
  if (mode === "schools") return schools(input);
  if (mode === "instance") return instanceInfo(input);
  const deviceUUID = String(input.deviceUUID || "").slice(0, 64);
  if (!/^[a-z0-9-]{8,64}$/i.test(deviceUUID)) return json(400, { error: "Appareil invalide" });

  let pn;
  try { pn = await import("pawnote"); } catch (e) { return json(500, { error: "Module Pronote absent : déploie le site avec ses dépendances (voir LISEZ-MOI)." }); }
  const session = pn.createSessionHandle();
  let refresh;
  try {
    if (mode === "qr") {
      const pin = String(input.pin || ""); if (!/^\d{4}$/.test(pin)) return json(400, { error: "Le code doit faire 4 chiffres." });
      if (!input.qr || typeof input.qr !== "object" || !input.qr.url) return json(400, { error: "QR code illisible." });
      refresh = await pn.loginQrCode(session, { deviceUUID, pin, qr: input.qr });
    } else if (mode === "token") {
      refresh = await pn.loginToken(session, { url: String(input.url), username: String(input.username), token: String(input.token), kind: Number(input.kind) || pn.AccountKind.STUDENT, deviceUUID });
    } else if (mode === "password" && !process.env.COGITO_ALLOW_ENT_PASSWORD) {
      return json(410, { error: "La connexion par mot de passe n’est plus proposée : utilise le QR code Pronote." });
    } else if (mode === "password") {
      const url = String(input.url || "");
      if (!/^https:\/\/[^\s]+$/i.test(url)) return json(400, { error: "Adresse Pronote invalide (elle commence par https://)." });
      refresh = await pn.loginCredentials(session, { url, username: String(input.username || ""), password: String(input.password || ""), kind: pn.AccountKind.STUDENT, deviceUUID });
    } else return json(400, { error: "Mode inconnu" });
  } catch (e) {
    const m = String((e && e.message) || e);
    const detail = m.replace(/[\r\n]+/g, " ").slice(0, 160);
    if (/ENT|CAS/i.test(m)) return json(401, { error: "Ton établissement passe par l’ENT : connecte-toi avec le QR code.", ent: true, detail });
    if (mode === "qr") return json(401, { error: "Code faux ou QR code expiré (il dure 10 min). Refais un QR code dans Pronote et réessaie.", detail });
    if (mode === "token") return json(401, { error: "Ta connexion Pronote a expiré : reconnecte-toi avec un nouveau QR code.", expired: true, detail });
    return json(401, { error: "Pronote a refusé la connexion. Si ton établissement passe par l’ENT (MonLycée.net…), tes identifiants ENT ne marchent pas ici : utilise le QR code.", detail });
  }

  const notes = [], devoirs = [], periodes = [];
  try {
    const tab = session.userResource && session.userResource.tabs && session.userResource.tabs.get(198); // onglet Notes
    const periods = tab ? (tab.periods && tab.periods.length ? tab.periods : (tab.defaultPeriod ? [tab.defaultPeriod] : [])) : [];
    const seen = new Set();
    const tri = periods.filter((p) => /trimestre/i.test(p.name || "")), sem = periods.filter((p) => /semestre/i.test(p.name || ""));
    const use = (tri.length ? tri : sem.length ? sem : periods.slice(0, 4)).slice(0, 4);
    for (const p of use) periodes.push({ nom: p.name, moyennes: [], generale: null, actuelle: !!(tab.defaultPeriod && tab.defaultPeriod.id === p.id), debut: iso(p.startDate), fin: iso(p.endDate) });
    for (const p of use) {
      let ov; try { ov = await pn.gradesOverview(session, p); } catch (e) { continue; }
      for (const g of (ov && ov.grades) || []) {
        if (!g || !g.value || g.value.kind !== 0 || !g.outOf || !g.outOf.points) continue;
        const v = Math.round((g.value.points / g.outOf.points) * 20 * 100) / 100;
        const d = iso(g.date); const s = (g.subject && g.subject.name) || "";
        const k = s + "|" + d + "|" + v; if (seen.has(k)) continue; seen.add(k);
        notes.push({ s, v, c: g.coefficient || 1, d, t: strip(g.comment || "") || "Note", sur: g.outOf.points, p: p.name });
      }
    }
  } catch (e) { /* notes indisponibles : on continue */ }
  try {
    const start = new Date(); const end = new Date(Date.now() + 21 * 864e5);
    const as = await pn.assignmentsFromIntervals(session, start, end);
    for (const a of as || []) devoirs.push({ s: (a.subject && a.subject.name) || "", t: strip(a.description).slice(0, 400), d: iso(a.deadline), fait: !!a.done });
  } catch (e) { /* devoirs indisponibles */ }

  return json(200, {
    ok: true,
    refresh: { url: refresh.url, username: refresh.username, token: refresh.token, kind: refresh.kind },
    demo: !!(session.information && session.information.demo),
    name: (session.user && session.user.name) || (session.userResource && session.userResource.name) || "",
    notes, devoirs, periodes,
  });
};

// ----- Recherche d'établissement (comme Papillon) -----
const UA = { "User-Agent": "Mozilla/5.0 (Cogito)" };
async function geocode(q) {
  const urls = [
    "https://data.geopf.fr/geocodage/search?limit=1&index=address&type=municipality&q=" + encodeURIComponent(q),
    "https://api-adresse.data.gouv.fr/search/?limit=1&type=municipality&q=" + encodeURIComponent(q),
  ];
  for (const u of urls) {
    try {
      const r = await fetch(u, { headers: UA }); if (!r.ok) continue;
      const j = await r.json(); const f = j && j.features && j.features[0];
      if (f) return { lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], place: (f.properties && (f.properties.city || f.properties.label)) || q };
    } catch (e) { /* service suivant */ }
  }
  return null;
}
async function nearby(lat, lon) {
  let pn = null; try { pn = await import("pawnote"); } catch (e) { /* on passe au service direct */ }
  if (pn && typeof pn.geolocation === "function") {
    try { const l = await pn.geolocation({ latitude: lat, longitude: lon }); if (Array.isArray(l) && l.length) return l.map((x) => ({ name: x.name, url: x.url, cp: String(x.postalCode || ""), dist: x.distance != null ? Math.round(x.distance / 100) / 10 : null })); } catch (e) { /* service direct */ }
  }
  const r = await fetch("https://www.index-education.com/swie/geoloc.php", { method: "POST", headers: Object.assign({ "Content-Type": "application/x-www-form-urlencoded" }, UA), body: "data=" + encodeURIComponent(JSON.stringify({ nomFonction: "geoLoc", lat, long: lon })) });
  const l = await r.json();
  const rad = (d) => d * Math.PI / 180;
  const km = (a, b, c, d) => { const x = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(x)) * 10) / 10; };
  return (Array.isArray(l) ? l : []).map((x) => ({ name: x.nomEtab, url: String(x.url || "").replace(/\/?$/, "/"), cp: String(x.cp || ""), dist: km(lat, lon, Number(x.lat), Number(x.long)) }));
}
const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const GENERIC = new Set(["lycee", "college", "lp", "general", "technologique", "professionnel", "prive", "public", "polyvalent", "de", "du", "des", "la", "le", "les", "et", "d", "l", "saint", "st", "ecole"]);
async function schools(input) {
  try {
    let lat = Number(input.lat), lon = Number(input.lon), place = "";
    const raw = String(input.q || "").trim().slice(0, 80);
    const words = norm(raw).split(" ").filter((w) => w.length >= 2);
    if (!isFinite(lat) || !isFinite(lon) || (!lat && !lon)) {
      if (raw.length < 2) return json(400, { error: "Tape le nom de ton lycée et ta ville (ex. Michelet Vanves)." });
      let g = null;
      const cp = raw.match(/\b\d{5}\b/);
      if (cp) g = await geocode(cp[0]);
      if (!g) for (const w of words.slice().reverse()) { if (GENERIC.has(w) || w.length < 3) continue; g = await geocode(w); if (g && norm(g.place).includes(w)) break; g = null; }
      if (!g) g = await geocode(raw);
      if (!g) return json(404, { error: "Ajoute ta ville après le nom du lycée (ex. Michelet Vanves)." });
      lat = g.lat; lon = g.lon; place = g.place;
    }
    const pl = norm(place).split(" ");
    const keys = words.filter((w) => !GENERIC.has(w) && !pl.includes(w) && !/^\d{5}$/.test(w));
    let list = (await nearby(lat, lon)).filter((x) => x.url && x.name).sort((a, b) => (a.dist || 0) - (b.dist || 0));
    if (keys.length) {
      const all = list.filter((x) => keys.every((k) => norm(x.name).includes(k)));
      list = all.length ? all : list.filter((x) => keys.some((k) => norm(x.name).includes(k)));
    }
    const want = words.includes("lycee") ? "lycee" : words.includes("college") ? "college" : null;
    if (want) list.sort((a, b) => (norm(b.name).includes(want) ? 1 : 0) - (norm(a.name).includes(want) ? 1 : 0));
    return json(200, { ok: true, list: list.slice(0, keys.length ? 12 : 25), place });
  } catch (e) { return json(502, { error: "La recherche d’établissements ne répond pas. Réessaie dans un instant.", detail: String((e && e.message) || e).slice(0, 160) }); }
}
async function instanceInfo(input) {
  let url = String(input.url || "");
  if (!/^https:\/\/[^\s]+$/i.test(url)) return json(400, { error: "Adresse Pronote invalide." });
  url = url.replace(/(mobile\.)?(eleve|parent|professeur)\.html.*$/i, "").replace(/\/?$/, "/");
  let ent = null, entName = "";
  try {
    const pn = await import("pawnote");
    if (typeof pn.instance === "function") {
      const info = await pn.instance(url);
      const cas = info && (info.casURL || info.casToken || info.entURL || info.entToken);
      ent = !!cas; if (cas && typeof cas === "string") { try { entName = new URL(cas).hostname.replace(/^www\./, ""); } catch (e) { /* */ } }
    }
  } catch (e) { /* on essaie autrement */ }
  if (ent === null) {
    try {
      const r = await fetch(url + "eleve.html?fd=1", { redirect: "manual", headers: UA });
      const loc = r.headers.get("location") || "";
      if (r.status >= 300 && r.status < 400 && loc) { const h = new URL(loc, url).hostname; ent = h !== new URL(url).hostname; if (ent) entName = h.replace(/^www\./, ""); }
      else ent = false;
    } catch (e) { ent = true; }
  }
  if (/monlycee/i.test(entName)) entName = "MonLycée.net";
  return json(200, { ok: true, ent, entName, url });
}

// ----- Diagnostic (sans donnée personnelle) : /api/pronote?diag=1 -----
async function diag(q) {
  const out = { node: process.version, region: process.env.VERCEL_REGION || null };
  const t = async (name, f) => { const t0 = Date.now(); try { out[name] = { ok: true, r: await f() }; } catch (e) { out[name] = { ok: false, err: String((e && e.message) || e).slice(0, 300) }; } out[name].ms = Date.now() - t0; };
  let pn = null;
  await t("pawnote", async () => { pn = await import("pawnote"); return Object.keys(pn).filter((k) => /geo|instance|login|Session/i.test(k)); });
  await t("geocode", () => geocode(q.q || "Vanves"));
  const g = (out.geocode.ok && out.geocode.r) || { lat: 48.8217, lon: 2.2893 };
  await t("pawnoteGeolocation", async () => { const l = await pn.geolocation({ latitude: g.lat, longitude: g.lon }); return { n: l.length, first: l.slice(0, 3) }; });
  await t("directGeoloc", async () => { const r = await fetch("https://www.index-education.com/swie/geoloc.php", { method: "POST", headers: Object.assign({ "Content-Type": "application/x-www-form-urlencoded" }, UA), body: "data=" + encodeURIComponent(JSON.stringify({ nomFonction: "geoLoc", lat: g.lat, long: g.lon })) }); const txt = await r.text(); return { status: r.status, start: txt.slice(0, 300) }; });
  await t("nearby", async () => { const l = await nearby(g.lat, g.lon); return { n: l.length, first: l.slice(0, 5) }; });
  const sample = out.nearby.ok ? out.nearby.r.first.slice(0, 3) : [];
  for (const [i, x] of sample.entries()) {
    await t("instanceRaw" + i, async () => { const info = await pn.instance(x.url); return { name: x.name, keys: Object.keys(info || {}), casURL: info && info.casURL, casToken: info && info.casToken, version: info && info.version }; });
    await t("instanceInfo" + i, async () => JSON.parse((await instanceInfo({ url: x.url })).body));
  }
  if (q.url) await t("instance", async () => { const r = await instanceInfo({ url: String(q.url) }); return JSON.parse(r.body); });
  return out;
}

// ----- Adaptateur Vercel -----
const __handler = exports.handler;
module.exports = async (req, res) => {
  if (req.method === "GET" && req.query && req.query.diag) { const d = await diag(req.query); res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); return res.status(200).send(JSON.stringify(d, null, 2)); }
  const body = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
  const r = await __handler({ httpMethod: req.method, headers: req.headers, body });
  res.status(r.statusCode);
  for (const [k, v] of Object.entries(r.headers || {})) res.setHeader(k, v);
  res.send(r.body);
};
