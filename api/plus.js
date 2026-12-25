// Cogito Pro : vérifie un paiement Stripe (lien de paiement), sans webhook.
// Réglages Vercel : STRIPE_SECRET_KEY (clé restreinte en lecture : Checkout Sessions + Subscriptions), PLUS_URL (lien de paiement).
// Chaque élève a un code secret (ref) envoyé au lien de paiement comme client_reference_id.
const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || (Object.entries(process.env).find(([k]) => /(KV_REST_API_URL|REDIS_REST_URL)$/.test(k)) || [])[1];
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || (Object.entries(process.env).find(([k]) => /(KV_REST_API_TOKEN|REDIS_REST_TOKEN)$/.test(k) && !/READ_ONLY/.test(k)) || [])[1];
const SK = process.env.STRIPE_SECRET_KEY || "";
async function redis(cmd) {
  if (!RURL || !RTOK) return null;
  const r = await fetch(RURL, { method: "POST", headers: { Authorization: "Bearer " + RTOK, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  const j = await r.json().catch(() => ({})); return j.result;
}
async function stripe(path) {
  const r = await fetch("https://api.stripe.com/v1/" + path, { headers: { Authorization: "Bearer " + SK } });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || "Stripe " + r.status); return j;
}
const okRef = (x) => /^cg_[a-z0-9]{12,40}$/.test(String(x || ""));
// Lit l'abonnement (ou le paiement unique) lié à une session et renvoie la date de fin des droits.
async function rightsFromSession(s) {
  if (!s || s.status !== "complete") return null;
  if (s.subscription) {
    const sub = typeof s.subscription === "string" ? await stripe("subscriptions/" + s.subscription) : s.subscription;
    return subRights(sub);
  }
  if (s.payment_status === "paid") return { sub: "", until: Date.now() + 31 * 864e5 }; // paiement unique : 1 mois
  return null;
}
function subRights(sub) {
  if (!sub || !["active", "trialing", "past_due"].includes(sub.status)) return null;
  const end = sub.current_period_end || (sub.items && sub.items.data && sub.items.data[0] && sub.items.data[0].current_period_end) || 0;
  return { sub: sub.id, until: (end ? end * 1000 : Date.now() + 31 * 864e5) + 2 * 864e5 }; // 2 jours de marge pour le renouvellement
}
async function save(ref, R) { await redis(["SET", "cogito:plus:" + ref, JSON.stringify(R), "EX", String(Math.max(3600, Math.round((R.until - Date.now()) / 1000) + 40 * 86400))]); await redis(["SADD", "cogito:plusrefs", ref]); }
// Exporté pour ai.js : l'élève a-t-il Cogito Pro en ce moment ? (renouvellement vérifié auprès de Stripe si besoin)
async function isPlus(ref) {
  if (!okRef(ref)) return false;
  const raw = await redis(["GET", "cogito:plus:" + ref]); if (!raw) return false;
  let R; try { R = JSON.parse(raw); } catch (e) { return false; }
  if (R.until > Date.now()) return true;
  if (!R.sub || !SK) return false;
  try { const n = subRights(await stripe("subscriptions/" + R.sub)); if (n) { await save(ref, n); return true; } } catch (e) {}
  return false;
}
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const send = (c, o) => res.status(c).json(o);
  if (req.method !== "POST") return send(405, { error: "Méthode non autorisée" });
  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const ref = String(b.ref || "");
  if (!okRef(ref)) return send(400, { error: "Code élève invalide" });
  try {
    if (b.mode === "status") { const raw = await redis(["GET", "cogito:plus:" + ref]); const p = await isPlus(ref); let until = 0; try { until = JSON.parse(raw || "{}").until || 0; } catch (e) {} return send(200, { ok: true, plus: p, until }); }
    if (!SK) return send(200, { ok: false, error: "Cogito Pro n’est pas encore ouvert." });
    // 1) retour direct du paiement sur ce téléphone : ?plus={CHECKOUT_SESSION_ID}
    if (b.session && /^cs_[A-Za-z0-9_]+$/.test(b.session)) {
      const s = await stripe("checkout/sessions/" + b.session);
      if (s.client_reference_id && s.client_reference_id !== ref) return send(200, { ok: false, error: "Ce paiement a été fait pour un autre compte." });
      const R = await rightsFromSession(s); if (!R) return send(200, { ok: false, error: "Paiement pas encore confirmé. Réessaie dans une minute." });
      await save(ref, R); return send(200, { ok: true, plus: true, until: R.until });
    }
    // 2) un parent a payé sur son téléphone : on cherche le paiement fait avec le code de l'élève
    let after = "", found = null;
    for (let page = 0; page < 3 && !found; page++) {
      const L = await stripe("checkout/sessions?limit=100&status=complete" + (after ? "&starting_after=" + after : ""));
      found = (L.data || []).find((s) => s.client_reference_id === ref) || null;
      if (!L.has_more || !L.data.length) break; after = L.data[L.data.length - 1].id;
    }
    if (!found) return send(200, { ok: false, error: "Je ne trouve pas encore de paiement pour ton compte. S’il vient d’être fait, réessaie dans une minute." });
    const R = await rightsFromSession(found); if (!R) return send(200, { ok: false, error: "L’abonnement n’est pas actif." });
    await save(ref, R); return send(200, { ok: true, plus: true, until: R.until });
  } catch (e) { return send(502, { error: "Vérification impossible pour le moment. Réessaie plus tard." }); }
};
module.exports.isPlus = isPlus;
