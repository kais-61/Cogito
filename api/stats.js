// Mesure d'audience anonyme de Cogito + avis des élèves.
// Aucune donnée personnelle : un identifiant aléatoire par appareil, la classe, la date de première ouverture.
// Les chiffres servent à savoir si l'appli est utile (utilisateurs actifs, rétention) — par exemple pour un investisseur.
const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || (Object.entries(process.env).find(([k]) => /(KV_REST_API_URL|REDIS_REST_URL)$/.test(k)) || [])[1];
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || (Object.entries(process.env).find(([k]) => /(KV_REST_API_TOKEN|REDIS_REST_TOKEN)$/.test(k) && !/READ_ONLY/.test(k)) || [])[1];
const KEY = process.env.STATS_KEY || "";
const { readToken, sign } = require("./_token.js");
const NIVS = ["6", "5", "4", "3", "2", "1", "T", "P"];
const P = "cogito:st:";
async function pipe(cmds) {
  if (!RURL || !RTOK) return cmds.map(() => ({ result: null }));
  const r = await fetch(RURL + "/pipeline", { method: "POST", headers: { Authorization: "Bearer " + RTOK, "Content-Type": "application/json" }, body: JSON.stringify(cmds) });
  return r.json();
}
const dstr = (t) => new Date(t).toISOString().slice(0, 10);
const okDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
function clean(txt) {
  return String(txt || "").slice(0, 500)
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[e-mail retiré]")
    .replace(/(\+?\d[\d .-]{7,}\d)/g, "[numéro retiré]")
    .replace(/[<>]/g, "");
}
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "POST") {
      const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      // seuls les appareils munis d'un jeton signé par le serveur sont comptés (impossible de gonfler les chiffres avec un script)
      let okOrigin = false; try { okOrigin = !!req.headers.origin && new URL(req.headers.origin).host === req.headers.host; } catch (e) {}
      const dev = readToken(req.headers["x-cogito-token"]);
      if (!okOrigin || !dev) return res.status(401).json({ ok: false });
      const id = sign("st|" + dev).replace(/[^a-z0-9]/gi, "").slice(0, 24); // identifiant anonyme dérivé, sans lien avec le compte
      const ip = String(req.headers["x-forwarded-for"] || "?").split(",")[0].trim();
      const lim = await pipe([["INCR", P + "ipm:" + ip + ":" + Math.floor(Date.now() / 60000)], ["EXPIRE", P + "ipm:" + ip + ":" + Math.floor(Date.now() / 60000), "120"]]);
      if (Number(lim[0] && lim[0].result) > 30) return res.status(429).json({ ok: false });
      const today = dstr(Date.now());
      const niv = NIVS.includes(String(b.niv)) ? String(b.niv) : "?";
      const cmds = [];
      if (b.e === "open") {
        const f = okDate(b.f) && b.f <= today ? b.f : today;
        const k = Math.round((Date.parse(today) - Date.parse(f)) / 864e5);
        cmds.push(["PFADD", P + "all", id], ["PFADD", P + "dau:" + today, id], ["EXPIRE", P + "dau:" + today, "7776000"], ["PFADD", P + "niv:" + niv, id]);
        if (b.parent) cmds.push(["PFADD", P + "parents", id]);
        if (k >= 0 && k <= 30) cmds.push(["PFADD", P + "ret:" + f + ":" + k, id], ["EXPIRE", P + "ret:" + f + ":" + k, "7776000"]);
        if (f === today) cmds.push(["PFADD", P + "new:" + today, id], ["EXPIRE", P + "new:" + today, "7776000"]);
      } else if (b.e === "session") {
        cmds.push(["INCR", P + "sess:" + today], ["EXPIRE", P + "sess:" + today, "7776000"], ["INCR", P + "sesstot"]);
        const q = Math.max(0, Math.min(200, Number(b.q) || 0)); if (q) cmds.push(["INCRBY", P + "qtot", String(q)]);
      } else if (b.e === "avis") {
        const note = Math.max(1, Math.min(5, Math.round(Number(b.note) || 0)));
        if (!note) return res.status(400).json({ ok: false });
        cmds.push(["LPUSH", P + "avis", JSON.stringify({ n: note, t: clean(b.txt), niv, d: today })], ["LTRIM", P + "avis", "0", "999"], ["INCR", P + "avisn"], ["INCRBY", P + "avissum", String(note)]);
      } else return res.status(400).json({ ok: false });
      await pipe(cmds);
      return res.status(200).json({ ok: true });
    }
    // GET : tableau de bord (chiffres agrégés ; les avis écrits seulement avec la clé)
    const full = KEY && String((req.query && req.query.k) || "") === KEY;
    const days = []; for (let i = 13; i >= 0; i--) days.push(dstr(Date.now() - i * 864e5));
    const cmds = [["PFCOUNT", P + "all"], ["PFCOUNT", P + "parents"], ["GET", P + "sesstot"], ["GET", P + "qtot"], ["GET", P + "avisn"], ["GET", P + "avissum"]];
    days.forEach((d) => cmds.push(["PFCOUNT", P + "dau:" + d], ["PFCOUNT", P + "new:" + d], ["GET", P + "sess:" + d]));
    NIVS.forEach((n) => cmds.push(["PFCOUNT", P + "niv:" + n]));
    const cohorts = days.slice(0, 13);
    cohorts.forEach((d) => cmds.push(["PFCOUNT", P + "ret:" + d + ":0"], ["PFCOUNT", P + "ret:" + d + ":1"], ["PFCOUNT", P + "ret:" + d + ":7"]));
    // 7 et 30 jours glissants
    cmds.push(["PFCOUNT", ...days.slice(7).map((d) => P + "dau:" + d)]);
    const d30 = []; for (let i = 29; i >= 0; i--) d30.push(dstr(Date.now() - i * 864e5));
    cmds.push(["PFCOUNT", ...d30.map((d) => P + "dau:" + d)]);
    const c30 = []; for (let i = 44; i >= 30; i--) c30.push(dstr(Date.now() - i * 864e5));
    c30.forEach((d) => cmds.push(["PFCOUNT", P + "ret:" + d + ":0"], ["PFCOUNT", P + "ret:" + d + ":30"]));
    cmds.push(["GET", "cogito:st:accounts"], ["GET", "cogito:plusint"]);
    days.forEach((d) => cmds.push(["GET", "cogito:qall:" + d]));
    cmds.push(["GET", "cogito:aicost:" + new Date().toISOString().slice(0, 7)]);
    if (full) cmds.push(["LRANGE", P + "avis", "0", "99"]);
    const r = (await pipe(cmds)).map((x) => x && x.result);
    let i = 0; const num = () => Number(r[i++]) || 0;
    const out = { users: num(), parents: num(), sessions: num(), questions: num() };
    const an = num(), as = num(); out.avis = { n: an, moyenne: an ? Math.round((as / an) * 10) / 10 : null };
    out.jours = days.map((d) => ({ d, actifs: num(), nouveaux: num(), seances: num() }));
    out.niveaux = {}; NIVS.forEach((n) => { out.niveaux[n] = num(); });
    out.retention = cohorts.map((d) => { const c0 = num(), c1 = num(), c7 = num(); return { d, cohorte: c0, j1: c1, j7: c7 }; });
    out.actifs7j = num();
    out.actifs30j = num();
    let a30 = 0, b30 = 0; c30.forEach(() => { a30 += num(); b30 += num(); }); out.retJ30 = a30 ? Math.round((b30 / a30) * 100) : null;
    out.comptes = num(); out.interetPro = num();
    const ia = days.map(() => num()); out.jours.forEach((x, k) => { x.ia = ia[k]; });
    const cost = Number(r[i++]) || 0; out.coutIA = full ? Math.round(cost * 100) / 100 : null;
    const ret = (k) => { const ok = out.retention.filter((x) => x.cohorte > 0 && (k === 1 ? x.d < days[13] : x.d <= days[6])); const a = ok.reduce((s, x) => s + x.cohorte, 0), b = ok.reduce((s, x) => s + x[k === 1 ? "j1" : "j7"], 0); return a ? Math.round((b / a) * 100) : null; };
    out.retJ1 = ret(1); out.retJ7 = ret(7);
    if (full) out.avisTextes = (r[i] || []).map((x) => { try { return JSON.parse(x); } catch (e) { return null; } }).filter(Boolean);
    out.complet = !!full; out.cle = !!KEY; out.redis = !!(RURL && RTOK);
    return res.status(200).json(out);
  } catch (e) {
    return res.status(200).json({ ok: false, error: "stats indisponibles" });
  }
};
