// Fonction serveur de Cogito : connexion à École Directe (notes + devoirs), comme Papillon.
// API non officielle d'École Directe, non affiliée à Aplim. Rien n'est enregistré ici :
// le mot de passe sert une seule fois, le jeton de reconnexion est renvoyé au téléphone de l'élève.
const BASE = "https://api.ecoledirecte.com";
const V = "8.0.0";
const UA = "Cogito/1.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148  EDMOBILE v" + V;
const hits = new Map();
const strip = (h) => String(h || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").trim();
const b64d = (s) => { try { return Buffer.from(String(s || ""), "base64").toString("utf-8"); } catch (e) { return ""; } };
const b64e = (s) => Buffer.from(String(s), "utf-8").toString("base64");
const kindPath = (k, up) => ({ E: "eleves", 1: "familles", 2: "familles" }[k] || "eleves").replace(/^./, (c) => (up ? c.toUpperCase() : c));

async function ed(path, data, headers) {
  const u = new URL(BASE + path); u.searchParams.set("v", V);
  const r = await fetch(u, { method: "POST", body: "data=" + encodeURIComponent(JSON.stringify(data || {})), headers: Object.assign({ "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA }, headers || {}), redirect: "manual" });
  const txt = await r.text();
  let j; try { j = JSON.parse(txt); } catch (e) { throw new Error("Réponse École Directe illisible (" + r.status + ")"); }
  j._h = r.headers; return j;
}

async function login(body) {
  const d = { identifiant: body.username, motdepasse: body.password, isReLogin: false, uuid: body.uuid, sesouvenirdemoi: true };
  if (body.cn && body.cv) d.fa = [{ cn: body.cn, cv: body.cv }];
  return ed("/v3/login.awp", d);
}

async function fetchAll(token, acc) {
  const notes = [], devoirs = [];
  const id = acc.id, k = acc.typeCompte || "E";
  try {
    const r = await ed(`/v3/${kindPath(k)}/${id}/notes.awp?verbe=get`, { anneeScolaire: "" }, { "X-Token": token });
    token = (r._h && r._h.get("x-token")) || r.token || token;
    for (const n of (r.data && r.data.notes) || []) {
      if (n.nonSignificatif) continue;
      const v = parseFloat(String(n.valeur || "").replace(",", ".")), sur = parseFloat(String(n.noteSur || "20").replace(",", "."));
      if (isNaN(v) || !sur) continue;
      notes.push({ s: n.libelleMatiere || n.codeMatiere || "", v: Math.round((v / sur) * 20 * 100) / 100, c: parseFloat(String(n.coef || "1").replace(",", ".")) || 1, d: String(n.date || "").slice(0, 10), t: n.devoir || "Note", sur });
    }
  } catch (e) { /* notes indisponibles */ }
  try {
    const r = await ed(`/v3/${kindPath(k, true)}/${id}/cahierdetexte.awp?verbe=get`, {}, { "X-Token": token });
    token = (r._h && r._h.get("x-token")) || r.token || token;
    const today = new Date().toISOString().slice(0, 10);
    const dates = Object.keys(r.data || {}).filter((d) => d >= today).sort().slice(0, 8);
    for (const date of dates) {
      let detail = null;
      try { detail = await ed(`/v3/${kindPath(k, true)}/${id}/cahierdetexte/${date}.awp?verbe=get`, {}, { "X-Token": token }); token = (detail._h && detail._h.get("x-token")) || detail.token || token; } catch (e) { /* on garde le résumé */ }
      const list = [].concat((r.data || {})[date] || []);
      const mats = (detail && detail.data && detail.data.matieres) || [];
      if (mats.length) {
        for (const m of mats) {
          if (!m.aFaire) continue;
          const t = strip(b64d(m.aFaire.contenu)) || "Travail à faire";
          devoirs.push({ s: m.matiere || "", t: ((m.interrogation ? "Contrôle : " : "") + t).slice(0, 400), d: date, fait: !!m.aFaire.effectue, ctrl: !!m.interrogation });
        }
      } else {
        for (const it of list) devoirs.push({ s: it.matiere || "", t: it.interrogation ? "Contrôle" : "Travail à faire", d: date, fait: !!it.effectue, ctrl: !!it.interrogation });
      }
    }
  } catch (e) { /* devoirs indisponibles */ }
  const edt = [];
  try {
    const d0 = new Date(), d1 = new Date(Date.now() + 8 * 864e5), f = (d) => d.toISOString().slice(0, 10);
    const r = await ed(`/v3/${k}/${id}/emploidutemps.awp?verbe=get`, { dateDebut: f(d0), dateFin: f(d1), avecTrous: false }, { "X-Token": token });
    token = (r._h && r._h.get("x-token")) || r.token || token;
    for (const c of (r.data || [])) {
      const st = String(c.start_date || ""), en = String(c.end_date || "");
      if (!st) continue;
      edt.push({ s: c.matiere || c.text || "Cours", d: st.slice(0, 10), h0: st.slice(11, 16), h1: en.slice(11, 16), salle: c.salle || "", prof: c.prof || "", annule: !!c.isAnnule, info: "" });
    }
  } catch (e) { /* emploi du temps indisponible */ }
  return { notes, devoirs, token, edt };
}

const send = (res, code, body) => { res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.status(code).send(JSON.stringify(body)); };

module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "Méthode non autorisée" });
  const origin = req.headers.origin, host = req.headers.host;
  if (origin) { try { if (new URL(origin).host !== host) return send(res, 403, { error: "Origine refusée" }); } catch (e) { return send(res, 403, { error: "Origine refusée" }); } }
  const ip = String(req.headers["x-forwarded-for"] || "?").split(",")[0].trim();
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 10) return send(res, 429, { error: "Trop de tentatives, réessaie dans une minute." });
  recent.push(now); hits.set(ip, recent);

  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const mode = String(b.mode || "login");
  const uuid = String(b.uuid || "").slice(0, 64);
  if (!/^[a-z0-9-]{8,64}$/i.test(uuid)) return send(res, 400, { error: "Appareil invalide" });
  try {
    let r;
    let cn = b.cn, cv = b.cv;
    if ((mode === "login" || mode === "2fa") && !process.env.COGITO_ALLOW_ED_PASSWORD) {
      // Connexion par mot de passe désactivée (décembre 2026) : pas d’accès officiel d’Aplim, et le mot de passe d’un élève ne doit pas transiter par nos serveurs.
      return send(res, 410, { error: "La connexion directe à École Directe n’est pas disponible : Aplim ne propose pas d’accès officiel. Ajoute tes devoirs avec une capture d’écran." });
    }
    if (mode === "login" || mode === "2fa") {
      if (!b.username || !b.password) return send(res, 400, { error: "Tape ton identifiant et ton mot de passe." });
      if (mode === "2fa") {
        // L'élève a répondu à la question de sécurité d'École Directe
        const a = await ed("/v3/connexion/doubleauth.awp?verbe=post", { choix: b64e(String(b.answer || "")) }, { "2fa-token": String(b.token || "") });
        if (a.code === 505) return send(res, 401, { error: "Mauvaise réponse à la question de sécurité. Réessaie." });
        if (!a.data || !a.data.cn) return send(res, 401, { error: "Question de sécurité expirée. Recommence la connexion.", detail: a.message });
        cn = a.data.cn; cv = a.data.cv;
      }
      r = await login({ username: b.username, password: b.password, uuid, cn, cv });
      if (r.code === 505) return send(res, 401, { error: "Identifiant ou mot de passe École Directe incorrect." });
      if (r.code === 250) {
        // Question de sécurité (double authentification)
        const tok = (r._h && (r._h.get("2fa-token") || r._h.get("x-token"))) || r.token;
        const q = await ed("/v3/connexion/doubleauth.awp?verbe=get", {}, { "2fa-token": tok });
        const qd = q.data || {};
        return send(res, 200, { ok: false, need2fa: true, token: tok, question: b64d(qd.question), propositions: (qd.propositions || []).map(b64d) });
      }
    } else if (mode === "refresh") {
      r = await ed("/v3/login.awp", { identifiant: b.username, uuid, isReLogin: true, motdepasse: "???", typeCompte: b.kind || "E", accesstoken: b.accessToken, fa: [{ cn, cv }] });
      if (r.code !== 200) return send(res, 401, { error: "Ta connexion École Directe a expiré : reconnecte-toi.", expired: true, detail: r.message });
    } else return send(res, 400, { error: "Mode inconnu" });

    if (r.code !== 200 || !r.data || !(r.data.accounts || []).length) return send(res, 401, { error: "École Directe a refusé la connexion.", detail: r.message || r.code });
    const acc = r.data.accounts.find((a) => a.typeCompte === "E") || r.data.accounts[0];
    const token = (r._h && r._h.get("x-token")) || r.token;
    const out = await fetchAll(token, acc);
    return send(res, 200, {
      ok: true, src: "ed", name: [acc.prenom, acc.nom].filter(Boolean).join(" "),
      refresh: { src: "ed", username: b.username, accessToken: acc.accessToken, cn: cn || null, cv: cv || null, kind: acc.typeCompte, token: "ed" },
      notes: out.notes, devoirs: out.devoirs, edt: out.edt,
    });
  } catch (e) {
    return send(res, 502, { error: "École Directe ne répond pas. Réessaie dans un instant.", detail: String((e && e.message) || e).slice(0, 160) });
  }
};
