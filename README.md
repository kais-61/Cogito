# Cogito

« Je révise, donc je réussis. » Appli de révision et de suivi scolaire, de la 6e à la terminale (voies générale et technologique ; voie professionnelle prévue sous le nom Cogito Pro).

## Organisation du dépôt

| Chemin | Rôle |
| --- | --- |
| `src/*.js`, `src/style.css` | Code source de l'appli (un fichier par module) |
| `src/shim.html` | Pont entre l'appli et les fonctions serveur (`/api/…`) |
| `src/build.sh` | Assemble les sources dans `src/index.html` (fichier généré, non versionné) |
| `scripts/build.sh` | Construit l'appli complète : produit `app.html`, puis vérifie la syntaxe |
| `app.html` | L'appli servie par Vercel (fichier généré, versionné pour le déploiement) |
| `index.html` | Page d'accueil du site |
| `stats.html` | Tableau de bord des chiffres d'usage (agrégés et anonymes) |
| `confidentialite.html` | Politique de confidentialité |
| `api/` | Fonctions serveur Vercel : IA, comptes, ligue, notifications, statistiques, Pronote, iCal… |
| `fonts/` | Police Outfit hébergée sur le site (licence OFL) |
| `vendor/` | pdf.js hébergé sur le site (lecture des PDF de cours) |
| `tests/` | Tests automatiques (Playwright) |

## Construire

```
bash scripts/build.sh
```

L'ordre des modules est fixé dans `src/build.sh` : les modules plus bas complètent ceux du dessus, et `start.js` lance l'appli en dernier.

## Tester

```
node tests/smoke.js
```

Nécessite Playwright. Le test lance un petit serveur local qui simule les fonctions `/api`.

## Variables d'environnement (Vercel)

| Variable | Rôle |
| --- | --- |
| `ANTHROPIC_API_KEY` | Clé de l'IA (jamais dans le code) |
| `AI_MONTHLY_USD` | Budget IA mensuel en dollars (50 par défaut) |
| `COGITO_SECRET` | Clé secrète du serveur : jetons d'appareil, hachage des identifiants, chiffrement des sauvegardes |
| `STATS_KEY` | Mot de passe du tableau de bord `stats.html` |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Base Redis (Upstash) |
