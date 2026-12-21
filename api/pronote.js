// Fonction serveur de Cogito : connexion à Pronote, comme l'appli Papillon.
// Utilise la bibliothèque non officielle « pawnote » (GPL-3.0), non affiliée à Index Éducation.
// Rien n'est enregistré ici : ni mot de passe, ni note. Le jeton de reconnexion est renvoyé au téléphone de l'élève.
const MAX_PER_MIN = 6;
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
    } else if (mode === "password") {
      const url = String(input.url || "");
      if (!/^https:\/\/[^\s]+$/i.test(url)) return json(400, { error: "Adresse Pronote invalide (elle commence par https://)." });
      refresh = await pn.loginCredentials(session, { url, username: String(input.username || ""), password: String(input.password || ""), kind: pn.AccountKind.STUDENT, deviceUUID });
    } else return json(400, { error: "Mode inconnu" });
  } catch (e) {
    const m = String((e && e.message) || e);
    if (/ENT|CAS/i.test(m)) return json(401, { error: "Ton lycée passe par un ENT : connecte-toi plutôt avec le QR code." });
    if (mode === "token") return json(401, { error: "Ta connexion Pronote a expiré : reconnecte-toi avec un nouveau QR code.", expired: true });
    return json(401, { error: "Connexion refusée par Pronote. Vérifie le code ou tes identifiants." });
  }

  const notes = [], devoirs = [];
  try {
    const tab = session.userResource && session.userResource.tabs && session.userResource.tabs.get(198); // onglet Notes
    const periods = tab ? (tab.periods && tab.periods.length ? tab.periods : (tab.defaultPeriod ? [tab.defaultPeriod] : [])) : [];
    const seen = new Set();
    for (const p of periods.slice(0, 4)) {
      let ov; try { ov = await pn.gradesOverview(session, p); } catch (e) { continue; }
      for (const g of (ov && ov.grades) || []) {
        if (!g || !g.value || g.value.kind !== 0 || !g.outOf || !g.outOf.points) continue;
        const v = Math.round((g.value.points / g.outOf.points) * 20 * 100) / 100;
        const d = iso(g.date); const s = (g.subject && g.subject.name) || "";
        const k = s + "|" + d + "|" + v; if (seen.has(k)) continue; seen.add(k);
        notes.push({ s, v, c: g.coefficient || 1, d, t: strip(g.comment || "") || "Note", sur: g.outOf.points });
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
    notes, devoirs,
  });
};

// ----- Adaptateur Vercel -----
const __handler = exports.handler;
module.exports = async (req, res) => {
  const body = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
  const r = await __handler({ httpMethod: req.method, headers: req.headers, body });
  res.status(r.statusCode);
  for (const [k, v] of Object.entries(r.headers || {})) res.setHeader(k, v);
  res.send(r.body);
};
