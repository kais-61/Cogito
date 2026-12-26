#!/bin/bash
cd "$(dirname "$0")"
{
cat <<'H'
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Cogito</title>
<meta name="claude:search" content="Cogito est une appli de révision et de suivi scolaire pour élèves de la 6ème à la terminale. Missions du jour, séances guidées étape par étape avec rédaction corrigée, programme de révision jour par jour créé à partir du cours envoyé en photo, suivi des notes avec un coach et espace parents protégé par un code. Un dragon compagnon évolue avec les XP.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="preload" href="/fonts/outfit-var.woff" as="font" type="font/woff" crossorigin>
<style>@font-face{font-family:"Outfit";src:url("/fonts/outfit-var.woff") format("woff");font-weight:100 900;font-display:swap}</style>
<style>
H
cat style.css
echo '</style></head><body class="t-home"><main id="app"></main>'
echo '<script>'
cat data.js fiches.js officiel.js svt.js programmes.js core.js dragon.js engine.js plan.js extra.js exams.js cours_ses.js cours_philo.js cours_amc.js cours_more.js cours_hg.js cours_fr.js cours.js exos.js exos_ses.js exos_philo.js exos_hg.js exos_fr.js stmg.js stmg_exos.js geodata.js geo.js tour.js ui.js focus.js devoirs.js edt.js nova.js account.js prog.js parent.js maths.js design.js ui2.js trim.js parent2.js fin.js passions.js petv2.js files.js tuto.js plus.js noai.js college.js college6.js college5.js college4.js mgen_col.js maths_cours.js maths_cours2.js exos_maths.js catalog.js maths_tc.js college_post.js cours_3e.js cours_2de.js cours_1re_sci.js cours_1re_lit.js cours_tle_sci.js cours_tle_lit.js cours_langues.js cours_llcer_arts.js exos_brevet.js exos_bac1.js exos_bac2.js exos_2de.js exos_1re.js exos_col_a.js exos_col_b.js exos_langues.js calme.js demo.js stats.js connect2.js consent.js fixes.js start.js
echo '</script></body></html>'
} > index.html
wc -c index.html
