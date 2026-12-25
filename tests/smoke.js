// Tests de bout en bout des parcours essentiels (Playwright, iPhone simulé).
// Lance un petit serveur local qui sert le site et simule les fonctions /api.
// Usage : node tests/smoke.js   (Playwright doit être installé ; NODE_PATH peut pointer vers son dossier)
const { chromium, devices } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..");
const out = path.join(__dirname, "out"); fs.mkdirSync(out, { recursive: true });
const seen = { aiPosts: 0, aiNoToken: 0, hello: 0, ical: 0, stats: 0 };
const srv = http.createServer((q, r) => {
  const u = q.url;
  const body = () => new Promise((ok) => { let b = ""; q.on("data", (c) => (b += c)); q.on("end", () => ok(b)); });
  const J = (c, o) => { r.writeHead(c, { "Content-Type": "application/json" }); r.end(JSON.stringify(o)); };
  if (u.startsWith("/api/ai?ping")) return J(200, { ready: true, claude: true });
  if (u.startsWith("/api/ai?hello")) { seen.hello++; return J(200, { token: "devtest1234.abc123.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" }); }
  if (u.startsWith("/api/ai")) return body().then((b) => { if (!q.headers["x-cogito-token"]) { seen.aiNoToken++; return J(401, { needToken: true }); } seen.aiPosts++; const p = JSON.parse(b).prompt || ""; return J(200, { json: { questions: [], explication: "ok" }, text: "ok", prompt: p }); });
  if (u.startsWith("/api/ical")) return body().then(() => { seen.ical++; const d = new Date(Date.now() + 864e5).toISOString().slice(0, 10); J(200, { ok: true, n: 2, edt: [{ s: "MATHEMATIQUES", d, h0: "08:00", h1: "09:00", salle: "B12", prof: "M. X", annule: false }, { s: "SES", d, h0: "10:00", h1: "11:00", salle: "", prof: "", annule: false }] }); });
  if (u.startsWith("/api/stats")) return body().then(() => { seen.stats++; J(200, { ok: true }); });
  if (u.startsWith("/api/")) return J(200, { ok: false });
  fs.readFile(path.join(root, u.split("?")[0]), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": u.endsWith(".woff") ? "font/woff" : "text/html; charset=utf-8" }); r.end(d); });
}).listen(8890);
let fails = 0; const ok = (c, m) => { console.log((c ? "OK   " : "ÉCHEC ") + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("dialog", (d) => d.accept());
  const base = "http://localhost:8890";
  // 1. Inscription : choix de la 6e
  await p.goto(base + "/app.html"); await p.waitForTimeout(900); await p.click("#rel"); await p.waitForTimeout(500);
  for (let i = 0; i < 8 && !(await p.$('[data-v="6"]')); i++) { const inp = await p.$("input[type=text]"); if (inp) await inp.fill("Inès"); const bs = await p.$$("button.b3d"); if (bs.length) await bs[bs.length - 1].click(); await p.waitForTimeout(400); }
  ok(!!(await p.$('[data-v="6"]')), "Inscription : l’élève peut choisir la 6e");
  // 2. Profil démo, accueil
  await p.goto(base + "/app.html?demo"); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelectorAll(".ov").forEach((o) => o.remove()));
  ok(await p.evaluate(() => S.nom === "Léa" && !!document.getElementById("demobar")), "Démo : profil fictif chargé avec le bandeau");
  await p.screenshot({ path: path.join(out, "1-accueil.png") });
  // 3. Matière avec chapitres, cours
  ok(await p.evaluate(() => { subj("Histoire-géo"); return allChaps("Histoire-géo").length > 0 && !document.getElementById("soon"); }), "Matière : chapitres affichés, pas de message « bientôt »");
  // 4. Matière sans chapitres : message + import du cours
  ok(await p.evaluate(() => { S.mats.push("Arts du cirque"); subj("Arts du cirque"); return !!document.getElementById("soon"); }), "Matière vide : message « bientôt » et bouton d’import du cours");
  // 5. Séance de cartes
  await p.evaluate(() => { document.querySelectorAll(".ov").forEach((o) => o.remove()); startCards("Histoire-géo"); }); await p.waitForTimeout(700);
  ok(await p.evaluate(() => /Vérifier|Choisis|Retourne|réponse/i.test(document.body.innerText)), "Séance : une question s’affiche");
  // 6. Exercices de maths générés
  ok(await p.evaluate(() => { S.niv = "5"; const q = mathGen("Nombres relatifs", 5); S.niv = "3"; return q.length >= 3; }), "Maths : exercices générés (5e)");
  // 7. IA : moins de 15 ans sans accord parental -> bloquée ; avec accord -> part avec un jeton, sans le prénom
  await p.evaluate(() => { S.by = new Date().getFullYear() - 12; S.pc = null; save(); });
  const pr = p.evaluate(() => aiJson("Explique la photosynthèse"));
  await p.waitForTimeout(400); ok(!!(await p.$("#pcgo")), "Accord parental demandé avant Nova (moins de 15 ans)");
  await p.check("#pcok"); await p.click("#pcgo"); await pr;
  ok(seen.aiPosts >= 1 && seen.hello >= 1 && seen.aiNoToken === 0, "Nova : demande envoyée avec un jeton signé");
  ok(await p.evaluate(() => !CTX().includes(S.nom)), "Nova : le prénom n’est pas envoyé à l’IA");
  // 8. Relier Pronote : choix sans mot de passe, puis lien iCal
  await p.evaluate(() => { S.pronote = null; PNW.mode = ""; PNI.svc = ""; pronoteScreen(); }); await p.waitForTimeout(400);
  ok(!!(await p.$("#opqr")) && !!(await p.$("#opical")) && !(await p.$("#pnpass")), "Pronote : QR code, iCal, capture ; aucun champ mot de passe");
  await p.screenshot({ path: path.join(out, "2-relier.png") });
  await p.click("#opical"); await p.waitForTimeout(200); await p.fill("#icu", "https://0750000x.index-education.net/pronote/ical/edt.ics?icalsecurise=abc"); await p.click("#icgo"); await p.waitForTimeout(500);
  ok(seen.ical === 1 && (await p.evaluate(() => S.edt.length === 2 && !!S.icalUrl)), "iCal : emploi du temps importé");
  // 9. École Directe : pas de connexion par mot de passe
  await p.evaluate(() => { PNI.svc = "ed"; pronoteScreen(); }); await p.waitForTimeout(300);
  ok(!(await p.$("input[type=password]")) && /capture/i.test(await p.evaluate(() => document.body.innerText)), "École Directe : explication et capture, pas de mot de passe");
  // 10. Réglages : avis, âge et accord parental ; espace parent côté élève
  await p.evaluate(() => profilo("reg")); await p.waitForTimeout(300);
  ok(!!(await p.$("#pcreg")), "Réglages : âge et accord parental visibles (retrait possible)");
  await p.evaluate(() => profilo("par")); await p.waitForTimeout(300);
  ok(!!(await p.$("#parsees")), "Espace parent : l’élève voit ce que son parent voit");
  ok(errs.length === 0, "Aucune erreur JavaScript" + (errs.length ? " : " + errs.slice(0, 3).join(" | ") : ""));
  // 11. Page d'accueil : plus de promesses fausses
  const land = fs.readFileSync(path.join(root, "index.html"), "utf8");
  ok(!/impossible d’aller sur les réseaux|cours complets pour chaque chapitre/.test(land), "Page d’accueil : promesses fausses retirées");
  ok(!/fonts\.googleapis/.test(fs.readFileSync(path.join(root, "app.html"), "utf8")), "Police hébergée sur le site (pas de Google Fonts)");
  await b.close(); srv.close();
  console.log(fails ? `\n${fails} échec(s)` : "\nTous les parcours passent.");
  process.exit(fails ? 1 : 0);
})();
