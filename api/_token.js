// Jetons d'appareil signés (HMAC) : prouvent qu'une requête vient d'une appli Cogito qui a demandé un jeton.
// Fichier préfixé par « _ » : Vercel ne le publie pas comme une fonction.
const crypto = require("crypto");
const SECRET = process.env.COGITO_SECRET || crypto.createHash("sha256").update("cogito-fallback:" + (process.env.ANTHROPIC_API_KEY || process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "dev")).digest("hex");
const sign = (s) => crypto.createHmac("sha256", SECRET).update(s).digest("base64url").slice(0, 32);
function makeToken(dev) { const ts = Date.now().toString(36); return dev + "." + ts + "." + sign("ai|" + dev + "|" + ts); }
function readToken(t) {
  const m = /^([a-z0-9-]{8,64})\.([a-z0-9]{6,12})\.([A-Za-z0-9_-]{32})$/i.exec(String(t || "")); if (!m) return null;
  const a = Buffer.from(sign("ai|" + m[1] + "|" + m[2])), b = Buffer.from(m[3]);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  if (Date.now() - parseInt(m[2], 36) > 60 * 864e5) return null; return m[1];
}
module.exports = { makeToken, readToken, SECRET, sign };
