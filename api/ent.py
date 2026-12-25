# Fonction serveur de Cogito : connexion à Pronote avec les identifiants de l'ENT (MonLycée.net, etc.).
# Même principe que Papillon : on se connecte à l'ENT, puis Pronote nous donne un QR code de connexion
# que Cogito utilise aussitôt. Le mot de passe sert une seule fois et n'est jamais enregistré.
# Utilise la bibliothèque non officielle « pronotepy » (MIT), non affiliée à Index Éducation.
from http.server import BaseHTTPRequestHandler
import json, functools, secrets, re, time, os
from urllib.parse import urlparse, urljoin

HITS = {}
UA = {"User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"}


def _pick_form(html, base):
    """Trouve le formulaire de connexion (celui qui a un champ mot de passe)."""
    from bs4 import BeautifulSoup
    soup = BeautifulSoup(html, "html.parser")
    for f in soup.find_all("form"):
        if f.find("input", {"type": "password"}):
            return f, soup
    return None, soup


def _follow_login_link(session, r):
    """Page intermédiaire (choix du profil, « se connecter avec mon identifiant »…) : on suit le bon lien."""
    from bs4 import BeautifulSoup
    soup = BeautifulSoup(r.text, "html.parser")
    best = None
    for a in soup.find_all(["a", "button"]):
        txt = (a.get_text(" ") or "").strip().lower()
        href = a.get("href") or a.get("data-href") or ""
        if not href or href.startswith("#") or "educonnect" in (txt + href).lower() or "parent" in txt:
            continue
        if re.search(r"identifiant|monlyc|[ée]l[èe]ve|se connecter|connexion|login", txt + " " + href.lower()):
            best = urljoin(r.url, href)
            break
    return session.get(best, headers=UA, timeout=20) if best else None


def ent_generic(username, password, pronote_url=None, **_):
    """Connexion générique à un ENT (Keycloak, CAS, formulaires classiques) en partant de Pronote."""
    import requests
    from pronotepy.exceptions import ENTLoginError
    s = requests.Session()
    T = []
    def tr(resp):
        for h in list(resp.history) + [resp]:
            u = urlparse(h.url)
            T.append("%s %s%s" % (h.status_code, u.hostname, u.path[:40]))
        return resp
    def fail(msg):
        raise ENTLoginError(msg + " | parcours : " + " > ".join(T[-6:]))
    r = tr(s.get(pronote_url, headers=UA, timeout=25))
    form = None
    for _i in range(4):
        form, soup = _pick_form(r.text, r.url)
        if form is not None:
            break
        nxt = _follow_login_link(s, r)
        if nxt is None:
            break
        r = tr(nxt)
    if form is None:
        fail("Formulaire de connexion introuvable sur " + (urlparse(r.url).hostname or "?"))
    payload = {}
    user_field = None
    for inp in form.find_all("input"):
        name = inp.get("name")
        if not name:
            continue
        t = (inp.get("type") or "text").lower()
        if t in ("checkbox", "radio") and not inp.has_attr("checked"):
            continue
        payload[name] = inp.get("value") or ""
        if t == "password":
            payload[name] = password
        elif user_field is None and t in ("text", "email") and not inp.get("value"):
            user_field = name
    for cand in ("username", "login", "email", "j_username", "identifiant", "user"):
        if cand in payload:
            user_field = cand
            break
    if user_field:
        payload[user_field] = username
    action = urljoin(r.url, form.get("action") or r.url)
    T.append("champs: " + ",".join(k for k in payload.keys())[:80])
    r2 = tr(s.post(action, data=payload, headers=UA, timeout=25))
    f2, soup2 = _pick_form(r2.text, r2.url)
    if f2 is not None and urlparse(r2.url).hostname == urlparse(action).hostname:
        # On lit le message affiché par l'ENT pour dire exactement ce qui bloque
        msg = ""
        for sel in ["#input-error", ".kc-feedback-text", "#kc-error-message", ".alert-error", ".alert-warning", ".pf-c-alert__title", "[role=alert]", ".error-message", ".fr-error-text", ".fr-alert"]:
            el = soup2.select_one(sel)
            if el and el.get_text(" ", strip=True):
                msg = el.get_text(" ", strip=True)[:160]
                break
        low = msg.lower()
        if re.search(r"temporair|bloqu|verrouill|trop de tentatives|disabled|locked", low):
            fail("ENT bloqué : " + msg)
        if re.search(r"invalid|incorrect|erron|non reconnu|ne correspond", low):
            fail("wrong login information · " + msg)
        fail("ENT : formulaire réaffiché sans message clair" + (" (" + msg + ")" if msg else "") + " · titre : " + ((soup2.title.string or "").strip()[:60] if soup2.title else "?"))
    # Pages qui se valident toutes seules en JavaScript (retour vers Pronote en « form_post ») : on les valide nous-mêmes
    from bs4 import BeautifulSoup
    for _j in range(4):
        sp = BeautifulSoup(r2.text, "html.parser")
        f3 = sp.find("form")
        if f3 is None or f3.find("input", {"type": "password"}) is not None:
            break
        hid = {i.get("name"): i.get("value") or "" for i in f3.find_all("input") if i.get("name") and (i.get("type") or "").lower() == "hidden"}
        auto = bool(re.search(r"\.submit\(\)|onload", r2.text[:20000], re.I)) or len(r2.text) < 4000
        if not hid or not auto:
            break
        act = urljoin(r2.url, f3.get("action") or r2.url)
        meth = (f3.get("method") or "post").lower()
        r2 = tr(s.post(act, data=hid, headers=UA, timeout=25) if meth == "post" else s.get(act, params=hid, headers=UA, timeout=25))
    # Page intermédiaire de l'ENT (conditions à accepter, mot de passe à changer…)
    if urlparse(r2.url).hostname == urlparse(action).hostname and re.search(r"required-action|update-password|terms|conditions", r2.url + r2.text[:3000], re.I):
        raise ENTLoginError("ENT : MonLycée.net te demande une action (accepter des conditions ou changer ton mot de passe). Connecte-toi une fois sur monlycee.net, puis réessaie.")
    return s.cookies


def ent_candidates(host):
    """Renvoie les fonctions de connexion ENT de pronotepy qui correspondent à l'adresse vers laquelle Pronote redirige."""
    from pronotepy import ent as E
    found = []
    if "monlycee" in host:
        found.append(("monlycee", ent_generic))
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
    if not any(n == "monlycee" for n, _f in found):
        found.append(("generique", ent_generic))
    if not any(n not in ("generique", "monlycee") for n, _f in found):
        try:
            from pronotepy.ent.generic_func import _open_ent_ng, _cas
            found.append(("open_ent_ng", functools.partial(_open_ent_ng, url="https://%s/auth/login" % host)))
            found.append(("cas", functools.partial(_cas, url="https://%s/login" % host)))
        except Exception:
            pass
    return found


def note_periods(client):
    """Les trimestres (ou à défaut les semestres) de l'année, dans l'ordre."""
    try:
        ps = list(client.periods or [])
    except Exception:
        return []
    tri = [p for p in ps if re.search(r"trimestre", p.name or "", re.I)]
    sem = [p for p in ps if re.search(r"semestre", p.name or "", re.I)]
    out = tri or sem or ps[:4]
    try:
        out.sort(key=lambda p: p.start)
    except Exception:
        pass
    return out[:4]


def collect(client):
    """Notes (périodes) et devoirs des 3 prochaines semaines, au format de Cogito."""
    import datetime
    notes, devoirs, seen = [], [], set()
    try:
        for per in note_periods(client):
            try:
                gs = per.grades
            except Exception:
                continue
            for g in gs:
                try:
                    v = float(str(g.grade).replace(",", "."))
                    sur = float(str(g.out_of).replace(",", "."))
                except Exception:
                    continue
                if not sur:
                    continue
                d = g.date.isoformat() if getattr(g, "date", None) else ""
                s = getattr(g.subject, "name", "") or ""
                val = round(v / sur * 20, 2)
                k = (s, d, val)
                if k in seen:
                    continue
                seen.add(k)
                try:
                    c = float(str(g.coefficient).replace(",", "."))
                except Exception:
                    c = 1
                notes.append({"s": s, "v": val, "c": c or 1, "d": d, "t": (getattr(g, "comment", "") or "Note")[:120], "sur": sur, "p": per.name})
    except Exception:
        pass
    try:
        today = datetime.date.today()
        for h in client.homework(today, today + datetime.timedelta(days=21)):
            txt = re.sub(r"\s+\n", "\n", re.sub(r"<[^>]+>", "", str(getattr(h, "description", "") or ""))).strip()
            devoirs.append({"s": getattr(h.subject, "name", "") or "", "t": txt[:400] or "Travail à faire", "d": h.date.isoformat() if getattr(h, "date", None) else "", "fait": bool(getattr(h, "done", False))})
    except Exception:
        pass
    return notes, devoirs


def extras(client):
    """Moyennes officielles de Pronote (avec ses coefficients), messagerie et informations de l'établissement."""
    import datetime
    out = {"moyennes": [], "generale": None, "messages": [], "infos": []}
    num = lambda x: float(str(x).replace(",", "."))
    def per_data(per):
        moy = []
        for a in per.averages:
            try:
                v, sur = num(a.student), num(a.out_of or 20)
                cl = None
                try:
                    cl = round(num(a.class_average) / sur * 20, 2)
                except Exception:
                    pass
                moy.append({"s": a.subject.name, "v": round(v / sur * 20, 2), "classe": cl})
            except Exception:
                continue
        gen = None
        try:
            gen = round(num(per.overall_average), 2)
        except Exception:
            pass
        return moy, gen
    try:
        cur = None
        try:
            cur = client.current_period
        except Exception:
            pass
        out["periodes"] = []
        for per in note_periods(client):
            try:
                moy, gen = per_data(per)
            except Exception:
                moy, gen = [], None
            is_cur = bool(cur is not None and per.id == cur.id)
            dd = lambda x: x.date().isoformat() if hasattr(x, "date") else (x.isoformat() if x else "")
            out["periodes"].append({"nom": per.name, "moyennes": moy, "generale": gen, "actuelle": is_cur, "debut": dd(getattr(per, "start", None)), "fin": dd(getattr(per, "end", None))})
            if is_cur:
                out["moyennes"], out["generale"], out["periode"] = moy, gen, per.name
        if not out["moyennes"] and out["periodes"]:
            last = out["periodes"][-1]
            out["moyennes"], out["generale"], out["periode"] = last["moyennes"], last["generale"], last["nom"]
    except Exception:
        pass
    # Emploi du temps des 14 prochains jours
    try:
        today = datetime.date.today()
        out["edt"] = []
        for l in client.lessons(today, today + datetime.timedelta(days=14))[:200]:
            try:
                sub = getattr(l.subject, "name", "") if getattr(l, "subject", None) else ""
                out["edt"].append({"s": sub or (getattr(l, "status", "") or "Cours"), "d": l.start.date().isoformat(), "h0": l.start.strftime("%H:%M"), "h1": l.end.strftime("%H:%M"), "salle": (getattr(l, "classroom", "") or "")[:30], "prof": (getattr(l, "teacher_name", "") or "")[:40], "annule": bool(getattr(l, "canceled", False)), "info": (getattr(l, "status", "") or "")[:40]})
            except Exception:
                continue
    except Exception:
        pass
    # Cahier de textes depuis la rentrée : ce que le prof a fait en classe (sert à savoir où en est l'élève)
    try:
        out["cdt"] = cahier(client)
    except Exception as e:
        out["cdt_err"] = str(e)[:200]
    try:
        ds = client.discussions()
        ds = sorted(ds, key=lambda d: d.date or datetime.datetime.min, reverse=True)[:10]
        for d in ds:
            item = {"id": str(getattr(d, "_participants_message_id", "") or d.subject)[:40], "t": (d.subject or "Message")[:120], "de": (d.creator or "")[:60], "d": d.date.isoformat() if d.date else "", "nonlu": int(d.unread or 0), "txt": ""}
            if item["nonlu"]:
                try:
                    m = d.messages[-1]
                    item["txt"] = re.sub(r"\s+", " ", str(m.content or ""))[:600]
                except Exception:
                    pass
            out["messages"].append(item)
    except Exception:
        pass
    try:
        since = datetime.datetime.now() - datetime.timedelta(days=30)
        infos = client.information_and_surveys(date_from=since)
        infos = sorted(infos, key=lambda i: i.creation_date or datetime.datetime.min, reverse=True)[:8]
        for i in infos:
            try:
                txt = re.sub(r"\s+", " ", str(i.content or ""))[:800]
            except Exception:
                txt = ""
            out["infos"].append({"id": str(i.id)[:40], "t": (i.title or "Information")[:120], "de": (i.author or "")[:60], "d": i.creation_date.isoformat() if i.creation_date else "", "lu": bool(i.read), "txt": txt})
    except Exception:
        pass
    return out


def cahier(client):
    import datetime
    today = datetime.date.today()
    w = client.get_week(today)
    r = client.post("PageCahierDeTexte", 89, {"domaine": {"_T": 8, "V": f"[1..{max(1, w)}]"}})
    L = (((r or {}).get("dataSec") or {}).get("data") or {}).get("ListeCahierDeTextes", {}).get("V") or []
    def v(x, *ks):
        for k in ks:
            if isinstance(x, dict):
                x = x.get(k)
            else:
                return None
        return x
    def clean(h):
        h = re.sub(r"<[^>]+>", " ", str(h or ""))
        h = h.replace("&nbsp;", " ").replace("&amp;", "&").replace("&#39;", "'").replace("&quot;", '"')
        return re.sub(r"\s+", " ", h).strip()
    res = []
    for les in L:
        sub = v(les, "Matiere", "V", "L") or ""
        d = v(les, "Date", "V") or v(les, "DateFin", "V") or ""
        m = re.match(r"(\d{1,2})/(\d{1,2})/(\d{4})", str(d))
        iso = f"{m.group(3)}-{int(m.group(2)):02d}-{int(m.group(1)):02d}" if m else ""
        for c in (v(les, "listeContenus", "V") or []):
            t = clean(c.get("L"))
            x = clean(v(c, "descriptif", "V"))
            cat = v(c, "categorie", "V", "L") or ""
            if not t and not x:
                continue
            res.append({"s": sub[:60], "d": iso, "t": t[:140], "x": x[:220], "k": str(cat)[:30]})
    res.sort(key=lambda a: a["d"])
    return res[-400:]


def _name(client):
    try:
        return client.info.name
    except Exception:
        return ""


def creds_of(client):
    c = client.export_credentials()
    return {"src": "py", "pronote_url": c.get("pronote_url"), "username": c.get("username"), "token": c.get("password"), "uuid": c.get("uuid"), "client_identifier": c.get("client_identifier")}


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
        # Diagnostic sans donnée personnelle : /api/ent?probe=<adresse Pronote>
        from urllib.parse import parse_qs
        q = parse_qs(urlparse(self.path).query)
        if q.get("probe"):
            try:
                import requests
                from bs4 import BeautifulSoup
                s = requests.Session()
                base = re.sub(r"(mobile\.)?(eleve|parent|professeur)\.html.*$", "", q["probe"][0])
                if not base.endswith("/"):
                    base += "/"
                r = s.get(base + "eleve.html", headers=UA, timeout=25)
                pages = []
                for _i in range(3):
                    soup = BeautifulSoup(r.text, "html.parser")
                    pages.append({
                        "url": r.url.split("?")[0], "status": r.status_code, "title": (soup.title.string if soup.title else "")[:80],
                        "forms": [{"id": f.get("id"), "action": (f.get("action") or "")[:120], "inputs": [[i.get("name"), i.get("type")] for i in f.find_all("input")]} for f in soup.find_all("form")][:5],
                        "links": [[(a.get_text(" ") or "").strip()[:40], (a.get("href") or "")[:120]] for a in soup.find_all("a")][:25],
                        "history": [h.headers.get("Location", "")[:120] for h in r.history],
                    })
                    if any(f["inputs"] and any(t == "password" for _n, t in f["inputs"]) for f in pages[-1]["forms"]):
                        break
                    nxt = _follow_login_link(s, r)
                    if nxt is None:
                        break
                    r = nxt
                return self.send(200, {"ok": True, "pages": pages})
            except Exception as e:
                return self.send(500, {"ok": False, "detail": str(e)[:300]})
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

        try:
            import pronotepy
        except Exception as e:
            return self.send(500, {"ok": False, "error": "Module Pronote absent sur le serveur.", "detail": str(e)[:160]})

        uuid = str(body.get("uuid") or "cogito-" + secrets.token_hex(8))[:64]
        if body.get("mode") == "token":
            # Resynchronisation avec le jeton gardé sur le téléphone (aucun mot de passe)
            try:
                client = pronotepy.Client.token_login(pronote_url=str(body.get("pronote_url")), username=str(body.get("username")), password=str(body.get("token")), uuid=str(body.get("uuid") or uuid), client_identifier=body.get("client_identifier"))
                if not client.logged_in:
                    raise Exception("non connecté")
                notes, devoirs = collect(client)
                return self.send(200, dict({"ok": True, "refresh": creds_of(client), "notes": notes, "devoirs": devoirs}, **extras(client)))
            except Exception as e:
                return self.send(401, {"ok": False, "expired": True, "error": "Ta connexion Pronote a expiré : reconnecte-toi.", "detail": (type(e).__name__ + ": " + str(e))[:160]})

        if body.get("mode") == "qr":
            # Connexion par QR code (comme l'appli Pronote), entièrement avec pronotepy
            try:
                qr = body.get("qr") or {}
                pin = str(body.get("pin") or "")
                if not isinstance(qr, dict) or not qr.get("url") or not re.match(r"^\d{4}$", pin):
                    return self.send(400, {"ok": False, "error": "QR code ou code à 4 chiffres invalide."})
                client = pronotepy.Client.qrcode_login(qr, pin, uuid=uuid)
                if not client.logged_in:
                    raise Exception("non connecté")
                notes, devoirs = collect(client)
                return self.send(200, dict({"ok": True, "refresh": creds_of(client), "name": _name(client), "notes": notes, "devoirs": devoirs}, **extras(client)))
            except Exception as e:
                return self.send(401, {"ok": False, "error": "Code faux ou QR code expiré (il dure 10 min). Refais un QR code dans Pronote et réessaie.", "detail": (type(e).__name__ + ": " + str(e))[:160]})

        # Connexion par identifiant et mot de passe de l'ENT : désactivée (décembre 2026).
        # Le mot de passe d'un élève ne doit pas transiter par nos serveurs, et la connexion automatisée à l'ENT
        # n'est pas autorisée par les éditeurs. Restent : QR code Pronote, lien iCal officiel, captures d'écran.
        if not os.environ.get("COGITO_ALLOW_ENT_PASSWORD"):
            return self.send(410, {"ok": False, "error": "La connexion par mot de passe ENT n’est plus proposée : utilise le QR code Pronote, le lien iCal ou une capture d’écran."})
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

        import requests

        # 1. Où Pronote envoie-t-il l'élève pour se connecter ?
        try:
            r = requests.get(eleve, headers=UA, allow_redirects=False, timeout=20)
            loc = r.headers.get("Location") if 300 <= r.status_code < 400 else None
            ent_host = urlparse(urljoin(eleve, loc)).hostname if loc else None
        except Exception as e:
            return self.send(502, {"ok": False, "error": "Pronote ne répond pas. Réessaie dans un instant.", "detail": str(e)[:160]})
        if not ent_host or ent_host == urlparse(eleve).hostname:
            # Pas d'ENT : identifiant Pronote directement
            try:
                client = pronotepy.Client(eleve, username=user, password=pwd, uuid=uuid)
                if not client.logged_in:
                    return self.send(401, {"ok": False, "error": "Identifiant ou mot de passe Pronote incorrect."})
                notes, devoirs = collect(client)
                return self.send(200, dict({"ok": True, "refresh": creds_of(client), "name": _name(client), "notes": notes, "devoirs": devoirs}, **extras(client)))
            except Exception as e:
                return self.send(401, {"ok": False, "error": "Pronote a refusé la connexion.", "detail": (type(e).__name__ + ": " + str(e))[:160]})

        # 2. Connexion via l'ENT, puis création d'un QR code de connexion
        tried, last = [], ""
        for name, fn in ent_candidates(ent_host):
            tried.append(name)
            try:
                client = pronotepy.Client(eleve, username=user, password=pwd, ent=fn)
                if not client.logged_in:
                    last = "non connecté"
                    continue
                # Pronote nous donne un QR code de connexion, qu'on utilise aussitôt pour obtenir un jeton durable
                pin = "%04d" % secrets.randbelow(10000)
                qr = client.request_qr_code_data(pin)
                try:
                    c2 = pronotepy.Client.qrcode_login(qr, pin, uuid=uuid)
                except Exception as e2:
                    last = "QR : " + type(e2).__name__ + ": " + str(e2)[:120]
                    c2 = None
                if c2 is None or not c2.logged_in:
                    # Dernier recours : on lit les notes avec la session ENT, sans reconnexion automatique
                    notes, devoirs = collect(client)
                    return self.send(200, dict({"ok": True, "refresh": {"src": "py", "token": None}, "name": _name(client), "notes": notes, "devoirs": devoirs, "warn": last}, **extras(client)))
                notes, devoirs = collect(c2)
                return self.send(200, dict({"ok": True, "refresh": creds_of(c2), "name": _name(c2), "ent": name, "notes": notes, "devoirs": devoirs}, **extras(c2)))
            except Exception as e:
                last = type(e).__name__ + ": " + str(e)[:140]
                el = str(e)
                if "wrong login" in el.lower():
                    return self.send(401, {"ok": False, "error": "MonLycée.net refuse l’identifiant ou le mot de passe. Vérifie-les en te connectant sur monlycee.net.", "detail": el.replace("wrong login information · ", "")[:160]})
                if el.startswith("ENT bloqué") or el.startswith("ENT : "):
                    return self.send(401, {"ok": False, "error": el.replace("ENT bloqué : ", "Ton compte MonLycée.net est temporairement bloqué (trop d’essais). Attends 15 minutes puis réessaie. ").replace("ENT : ", "")[:300]})
        return self.send(401, {"ok": False, "error": "Je n’arrive pas à me connecter à ton ENT (%s). Utilise la méthode QR code en attendant." % ent_host, "detail": (", ".join(tried) + " · " + last)[:200]})
