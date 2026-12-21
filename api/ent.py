# Fonction serveur de Cogito : connexion à Pronote avec les identifiants de l'ENT (MonLycée.net, etc.).
# Même principe que Papillon : on se connecte à l'ENT, puis Pronote nous donne un QR code de connexion
# que Cogito utilise aussitôt. Le mot de passe sert une seule fois et n'est jamais enregistré.
# Utilise la bibliothèque non officielle « pronotepy » (MIT), non affiliée à Index Éducation.
from http.server import BaseHTTPRequestHandler
import json, functools, secrets, re, time
from urllib.parse import urlparse, urljoin

HITS = {}
UA = {"User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"}


def ent_candidates(host):
    """Renvoie les fonctions de connexion ENT de pronotepy qui correspondent à l'adresse vers laquelle Pronote redirige."""
    from pronotepy import ent as E
    found = []
    for name in dir(E):
        f = getattr(E, name)
        if not isinstance(f, functools.partial):
            continue
        for v in (f.keywords.get("url"), f.keywords.get("domain")):
            if not v:
                continue
            h = urlparse(v if "://" in v else "https://" + v).hostname or ""
            if h and (h == host or host.endswith("." + h) or h.endswith("." + host)):
                found.append((name, f))
    if not found and ("iledefrance" in host or "monlycee" in host):
        found.append(("ile_de_france", E.ile_de_france))
    if not found:
        try:
            from pronotepy.ent.generic_func import _open_ent_ng, _cas
            found.append(("open_ent_ng", functools.partial(_open_ent_ng, url="https://%s/auth/login" % host)))
            found.append(("cas", functools.partial(_cas, url="https://%s/login" % host)))
        except Exception:
            pass
    return found


class handler(BaseHTTPRequestHandler):
    def send(self, code, body):
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        # Diagnostic sans donnée personnelle
        try:
            import pronotepy
            ver = getattr(pronotepy, "__version__", "?")
            from pronotepy import ent as E
            n = len([x for x in dir(E) if isinstance(getattr(E, x), functools.partial)])
            self.send(200, {"ok": True, "pronotepy": ver, "ents": n})
        except Exception as e:
            self.send(500, {"ok": False, "detail": str(e)[:200]})

    def do_POST(self):
        origin = self.headers.get("Origin")
        host = self.headers.get("Host")
        if origin and urlparse(origin).netloc != host:
            return self.send(403, {"ok": False, "error": "Origine refusée"})
        ip = (self.headers.get("X-Forwarded-For") or "?").split(",")[0].strip()
        now = time.time()
        recent = [t for t in HITS.get(ip, []) if now - t < 60]
        if len(recent) >= 6:
            return self.send(429, {"ok": False, "error": "Trop de tentatives, réessaie dans une minute."})
        recent.append(now)
        HITS[ip] = recent
        try:
            n = int(self.headers.get("Content-Length") or 0)
            body = json.loads(self.rfile.read(min(n, 20000)) or b"{}")
        except Exception:
            return self.send(400, {"ok": False, "error": "Requête invalide"})

        url = str(body.get("url") or "")
        user = str(body.get("username") or "").strip()
        pwd = str(body.get("password") or "")
        if not re.match(r"^https://[^\s]+$", url):
            return self.send(400, {"ok": False, "error": "Choisis d’abord ton établissement."})
        if not user or not pwd:
            return self.send(400, {"ok": False, "error": "Tape ton identifiant et ton mot de passe."})
        base = re.sub(r"(mobile\.)?(eleve|parent|professeur)\.html.*$", "", url)
        if not base.endswith("/"):
            base += "/"
        eleve = base + "eleve.html"

        try:
            import requests
            import pronotepy
        except Exception as e:
            return self.send(500, {"ok": False, "error": "Module Pronote absent sur le serveur.", "detail": str(e)[:160]})

        # 1. Où Pronote envoie-t-il l'élève pour se connecter ?
        try:
            r = requests.get(eleve, headers=UA, allow_redirects=False, timeout=20)
            loc = r.headers.get("Location") if 300 <= r.status_code < 400 else None
            ent_host = urlparse(urljoin(eleve, loc)).hostname if loc else None
        except Exception as e:
            return self.send(502, {"ok": False, "error": "Pronote ne répond pas. Réessaie dans un instant.", "detail": str(e)[:160]})
        if not ent_host or ent_host == urlparse(eleve).hostname:
            return self.send(200, {"ok": True, "direct": True})  # pas d'ENT : connexion Pronote classique

        # 2. Connexion via l'ENT, puis création d'un QR code de connexion
        tried, last = [], ""
        for name, fn in ent_candidates(ent_host):
            tried.append(name)
            try:
                client = pronotepy.Client(eleve, username=user, password=pwd, ent=fn)
                if not client.logged_in:
                    last = "non connecté"
                    continue
                pin = "%04d" % secrets.randbelow(10000)
                qr = client.request_qr_code_data(pin)
                nom = ""
                try:
                    nom = client.info.name
                except Exception:
                    pass
                return self.send(200, {"ok": True, "qr": qr, "pin": pin, "ent": name, "name": nom})
            except Exception as e:
                last = type(e).__name__ + ": " + str(e)[:140]
                if "ENTLoginError" in type(e).__name__ or "wrong login" in str(e).lower():
                    return self.send(401, {"ok": False, "error": "Identifiant ou mot de passe incorrect. Ce sont ceux de ton ENT (ex. MonLycée.net).", "detail": name})
        return self.send(401, {"ok": False, "error": "Je n’arrive pas à me connecter à ton ENT (%s). Utilise la méthode QR code en attendant." % ent_host, "detail": (", ".join(tried) + " · " + last)[:200]})
