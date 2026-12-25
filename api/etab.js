// Spécialités et voies proposées par un lycée, d'après l'open data de l'Éducation nationale (data.education.gouv.fr).
// GET /api/etab?uai=0920144Y  →  { ok, nom, voies:{g,t,p}, spe:[…] }   (aucune donnée personnelle)
const BASE = "https://data.education.gouv.fr";
const DS_SPE = ["fr-en-effectifs-specialites-triplettes-1ere-generale", "fr-en-effectifs-specialites-doublettes-terminale-generale"];
const DS_ANN = "fr-en-annuaire-education";
const SPE_RULES = [
  [/math/, "Maths"], [/physique_chimie|physique-chimie|physique et chimie/, "Physique-chimie"], [/vie_et_de_la_terre|vie et de la terre|\bsvt\b/, "SVT"],
  [/economiques_et_sociales|economiques et sociales|\bses\b/, "SES"], [/geopolitique|hggsp/, "HGGSP"], [/humanites|\bhlp\b/, "HLP"],
  [/monde_contemporain|monde contemporain|\bamc\b/, "AMC"], [/llcer|langues_litteratures|langues, litteratures|langues litteratures/, "LLCER"],
  [/antiquite|\blca\b/, "LCA"], [/sciences_informatiques|sciences informatiques|\bnsi\b/, "NSI"], [/sciences_de_l_ingenieur|sciences de l.ingenieur/, "Sciences de l’ingénieur"],
  [/biologie_ecologie|biologie-ecologie|biologie ecologie/, "Biologie-écologie"], [/pratiques_et_cultures_sportives|pratiques et cultures sportives|eppcs/, "EPPCS"],
  [/arts_plastiques|arts plastiques/, "Arts plastiques"], [/cinema/, "Cinéma-audiovisuel"], [/theatre/, "Théâtre"], [/musique/, "Musique"], [/danse/, "Danse"],
  [/histoire_des_arts|histoire des arts/, "Histoire des arts"], [/cirque/, "Arts du cirque"],
];
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
async function ods(ds, q) {
  // API v1 (recherche plein texte sur l'UAI), puis v2.1 en secours
  const tries = [`${BASE}/api/records/1.0/search/?dataset=${ds}&q=${encodeURIComponent(q)}&rows=60`, `${BASE}/api/explore/v2.1/catalog/datasets/${ds}/records?where=${encodeURIComponent('"' + q + '"')}&limit=60`];
  for (const u of tries) {
    try {
      const r = await fetch(u, { headers: { accept: "application/json" } }); if (!r.ok) continue;
      const j = await r.json();
      const rows = (j.records || []).map((x) => x.fields || x.record?.fields || x).concat(j.results || []);
      if (rows.length) return rows.filter((f) => JSON.stringify(f).toUpperCase().includes(q));
    } catch (e) { /* source suivante */ }
  }
  return [];
}
const yes = (v) => v === 1 || v === "1" || v === true || /^(oui|o|1)$/i.test(String(v || ""));
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "s-maxage=604800, stale-while-revalidate=86400");
  const uai = String((req.query && req.query.uai) || "").toUpperCase().trim();
  if (!/^\d{7}[A-Z]$/.test(uai)) return res.status(400).json({ error: "Code établissement (UAI) invalide." });
  const out = { ok: true, uai, nom: "", voies: null, spe: [] };
  try {
    const ann = (await ods(DS_ANN, uai))[0];
    if (ann) {
      out.nom = ann.nom_etablissement || ann.appellation_officielle || "";
      if ("voie_generale" in ann || "voie_technologique" in ann || "voie_professionnelle" in ann) out.voies = { g: yes(ann.voie_generale), t: yes(ann.voie_technologique), p: yes(ann.voie_professionnelle) };
    }
    const found = new Set();
    for (const ds of DS_SPE) {
      const rows = await ods(ds, uai);
      for (const f of rows) for (const [k, v] of Object.entries(f)) {
        const key = norm(k), val = norm(v);
        const num = typeof v === "number" ? v : Number(String(v).replace(",", "."));
        for (const [re, name] of SPE_RULES) {
          if (re.test(key) && isFinite(num) && num > 0) found.add(name); // colonne « spécialité » avec un effectif
          else if (typeof v === "string" && re.test(val) && /special|enseignement|libelle|matiere|discipline/.test(key)) found.add(name); // ligne avec un libellé
        }
      }
    }
    out.spe = [...found];
  } catch (e) { out.ok = false; out.error = "Données indisponibles pour le moment."; }
  return res.status(200).json(out);
};
