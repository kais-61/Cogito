// Import de l'emploi du temps par le lien iCal officiel de Pronote (fonction « Exporter au format iCal »).
// Aucun identifiant : l'élève colle le lien que Pronote lui donne. Le lien n'est pas conservé par le serveur.
const MAX = 2_000_000;
const okHost = (h) => /(^|\.)index-education\.net$/i.test(h) || /pronote/i.test(h);
function bad(h) { return /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|\[)/i.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h); }
function unfold(t) { return t.replace(/\r?\n[ \t]/g, ""); }
function unesc(v) { return String(v || "").replace(/[<>]/g, "").replace(/\\n/gi, " ").replace(/\\,/g, ",").replace(/\\;/g, ";").replace(/\\\\/g, "\\").trim(); }
const PARIS = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
function when(prop, val) {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(val.trim()); if (!m) return null;
  if (!m[4]) return { d: `${m[1]}-${m[2]}-${m[3]}`, h: "00:00" };
  if (m[7]) { // heure UTC -> heure de Paris
    const p = Object.fromEntries(PARIS.formatToParts(new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]))).map((x) => [x.type, x.value]));
    return { d: `${p.year}-${p.month}-${p.day}`, h: `${p.hour}:${p.minute}` };
  }
  return { d: `${m[1]}-${m[2]}-${m[3]}`, h: `${m[4]}:${m[5]}` }; // déjà en heure locale (TZID=Europe/Paris)
}
function parse(ics) {
  const out = [];
  for (const blk of unfold(ics).split("BEGIN:VEVENT").slice(1)) {
    const body = blk.split("END:VEVENT")[0]; const f = {};
    for (const line of body.split(/\r?\n/)) { const i = line.indexOf(":"); if (i < 0) continue; const key = line.slice(0, i).split(";")[0].toUpperCase(); f[key] = { full: line.slice(0, i), v: line.slice(i + 1) }; }
    if (!f.DTSTART || !f.DTEND) continue;
    const a = when(f.DTSTART.full, f.DTSTART.v), b = when(f.DTEND.full, f.DTEND.v); if (!a || !b) continue;
    const sum = unesc(f.SUMMARY && f.SUMMARY.v);
    const annule = /annul|absent/i.test(sum + " " + unesc(f.STATUS && f.STATUS.v)) || /CANCELLED/i.test(f.STATUS ? f.STATUS.v : "");
    // Pronote : « Matière - Professeur » le plus souvent
    const parts = sum.split(/\s+-\s+/);
    out.push({ s: (parts[0] || "Cours").slice(0, 60), d: a.d, h0: a.h, h1: b.h, salle: unesc(f.LOCATION && f.LOCATION.v).slice(0, 30), prof: (parts[1] || "").slice(0, 40), annule });
  }
  return out;
}
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  let okOrigin = false; try { okOrigin = !!req.headers.origin && new URL(req.headers.origin).host === req.headers.host; } catch (e) {}
  if (!okOrigin) return res.status(403).json({ ok: false, error: "Origine refusée" });
  try {
    const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    let u; try { u = new URL(String(b.url || "").trim().replace(/^webcal:/i, "https:")); } catch (e) { return res.status(400).json({ ok: false, error: "Ce n’est pas un lien valide. Copie le lien iCal donné par Pronote." }); }
    if (u.protocol !== "https:" || bad(u.hostname) || !okHost(u.hostname) || !/ical|\.ics/i.test(u.pathname + u.search)) return res.status(400).json({ ok: false, error: "Ce lien ne vient pas de Pronote. Dans Pronote : Emploi du temps, puis l’icône iCal, puis copie le lien." });
    const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 9000);
    const r = await fetch(u.toString(), { signal: ac.signal, redirect: "follow", headers: { Accept: "text/calendar" } }).finally(() => clearTimeout(tm));
    try { const fu = new URL(r.url || u.toString()); if (fu.protocol !== "https:" || bad(fu.hostname) || !okHost(fu.hostname)) return res.status(400).json({ ok: false, error: "Lien redirigé hors de Pronote : refusé." }); } catch (e) {}
    if (!r.ok) return res.status(502).json({ ok: false, error: "Pronote n’a pas répondu (code " + r.status + "). Vérifie que le lien est encore valable." });
    const txt = (await r.text()).slice(0, MAX);
    if (!/BEGIN:VCALENDAR/.test(txt)) return res.status(502).json({ ok: false, error: "Le lien ne renvoie pas un calendrier." });
    const today = new Date(Date.now() - 864e5).toISOString().slice(0, 10), until = new Date(Date.now() + 28 * 864e5).toISOString().slice(0, 10);
    const edt = parse(txt).filter((x) => x.d >= today && x.d <= until).slice(0, 600);
    return res.status(200).json({ ok: true, edt, n: edt.length });
  } catch (e) {
    return res.status(502).json({ ok: false, error: "Lecture du calendrier impossible pour le moment. Réessaie plus tard." });
  }
};
module.exports.parse = parse;
