# -*- coding: utf-8 -*-
"""
Génère / met à jour le site Akeed – Fournisseurs.
  1) copie le dossier Bureau\\Fournisseurs_Bornes_Multifonction + le fichier Excel dans  ..\\data
  2) extrait les photos du tableau Excel dans ..\\assets\\excel
  3) écrit ..\\assets\\js\\data.enc.js : toutes les feuilles, articles, fichiers,
     CHIFFRÉS avec le mot de passe du site (AES-256-GCM, clé PBKDF2-SHA256)
Relancer après chaque mise à jour du tableau :  python outils\\generer_site.py
Changer le mot de passe :  python outils\\generer_site.py --nouveau-mot-de-passe
Le mot de passe est gardé seulement sur ce PC (outils\\.motdepasse), jamais envoyé sur GitHub.
Prod by Oussema Jl
"""
import base64, getpass, io, json, os, re, shutil, sys, zipfile
from pathlib import Path
from urllib.parse import quote
import openpyxl

SITE = Path(__file__).resolve().parent.parent
DESKTOP = SITE.parent
SRC_XLSX = DESKTOP / "Fournisseurs_Bornes_Multifonction.xlsx"
SRC_DIR = DESKTOP / "Fournisseurs_Bornes_Multifonction"
DATA = SITE / "data"
DST_DIR = DATA / "Fournisseurs_Bornes_Multifonction"
DST_XLSX = DATA / "Fournisseurs_Bornes_Multifonction.xlsx"
EXCEL_IMG = SITE / "assets" / "excel"
# TPE non bancaires (tableau Proforma)
SRC_TPE = DESKTOP / "Proforma_TPE_non_bancaires_30-11-2026.xlsx"
DST_TPE = DATA / "Proforma_TPE_non_bancaires.xlsx"
PWD_FILE = SITE / "outils" / ".motdepasse"
PBKDF2_ITER = 310000

IMG = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp"}
VID = {".mp4", ".webm", ".mov", ".m4v"}

# mot-clé (dans le nom du fournisseur Excel) -> mot-clé du dossier
FOLDER_KEYS = [
    ("chuangli", "chuangli"), ("poling", "poling"), ("blu-ray", "blu-ray"),
    ("hongzhou", "hongzhou"), ("lcdkiosk", "lcdkiosk"), ("lean kiosk", "lean kiosk"),
    ("seelinkin", "seelinkin"), ("diversity", "diversity"), ("huachen", "hcctg"),
    ("hcctg", "hcctg"), ("urovo", "urovo"), ("telpo", "telpo"), ("ciontek", "ciontek"),
    ("nexgo", "nexgo"), ("xinguodu", "nexgo"), ("sunmi", "sunmi"), ("centerm", "centerm"),
    ("topwise", "topwise"), ("rongta", "rongta"), ("xprinter", "xprinter"),
    ("hprt", "hprt"), ("hanin", "hprt"),
    ("hentouch", "hentouch"), ("greentouch", "hentouch"), ("artway", "hentouch"),
    ("eprinter", "eprinter"),
    ("masung", "masung"), ("kytronics", "kytronics"), ("hpti", "hpti"),
    ("beiyang", "beiyang"), ("rexod", "rexod"),
    ("tcang", "tcang"), ("xishida", "xishida"), ("hongjiali", "hongjiali"),
    ("xingtongda", "xtd"), ("creator", "creator"), ("cashway", "cashway"),
    ("wisecard", "wisecard"), ("feitian", "feitian"), ("expofarm", "expofarm"),
    ("cash protect", "expofarm"), ("grg", "grg"), ("hdfocus", "hdfocus"),
    ("aiyos", "aiyos"), ("uniview", "univiewlcd.com"), ("electron technology co", "elc electron"), ("morefun", "morefun"), ("julong", "julong"),
    ("kiosksfactory", "jieyang"), ("jieyang", "jieyang"), ("kaimingyang", "kmy"),
    # accessoires de borne (28/12)
    ("ttce", "ttce"), ("syncotek", "syncotek"), ("hampo", "hampo"), ("sharevdi", "sharevdi"), ("hystou", "hystou"), ("siniwo", "siniwo"), ("j&r technology", "j&r technology"),
    ("rakinda", "rakinda"), ("xtiot", "xtiot"), ("hfsecurity", "hfsecurity"), ("haveways", "haveways"), ("eloam", "eloam"), ("keyu", "keyu"), ("davo", "davo"), ("innovative technology", "innovative technology"), ("crane payment", "crane payment"), ("smarttec", "smarttec"), ("ribao", "ribao"), ("south automation", "south automation"),
    ("elp (", "elp (sales"), ("ict - ", "ict (sales"),
]

STATUS = {
    "FFC6EFCE": "termine",
    "FFFFDDAA": "partiel", "FFFFEB9C": "partiel",
    "FFFFC7CE": "attente",
}


def url(rel: Path) -> str:
    return "/".join(quote(p, safe="") for p in rel.as_posix().split("/"))


def est_nda(nom: str) -> bool:
    """Accord de confidentialité (NDA) : jamais sur le site public. « Rakinda » et « anti-vandale » ne sont pas des NDA."""
    return "NDA" in nom or bool(re.search(r"(?<![a-z])nda", nom, re.I))


# --- noms à ne jamais montrer sur le site (règles dans outils/noms_masques.json, fichier local non publié) ---
MASQUES = [(re.compile(a, re.I), b) for a, b in
           json.loads((SITE / "outils" / "noms_masques.json").read_text(encoding="utf-8"))["regles"]]


def masquer(s: str) -> str:
    for rx, b in MASQUES:
        s = rx.sub(b, s)
    return s


def copier_excel_masque(src: Path, dst: Path):
    """Copie le tableau vers data\\ (téléchargeable sur le site) en masquant les noms ; l'original n'est pas touché."""
    with zipfile.ZipFile(src) as zi, zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as zo:
        for it in zi.infolist():
            b = zi.read(it.filename)
            if it.filename.endswith((".xml", ".rels", ".vml")):
                b = masquer(b.decode("utf-8")).encode("utf-8")
            zo.writestr(it, b)


# --- documents avec coordonnées bancaires : jamais dans data\\ (publié sans chiffrement) ---
RX_BANQUE = [re.compile(x, re.I) for x in (
    r"\bswift\b|\bIBAN\b|\bBIC\b", r"beneficiary|bénéficiaire",
    r"bank\s*(name|address|account|information|details|code)", r"(account|a/c)\s*(no\b|number|n°|#|:)")]
CACHE_BANQUE = SITE / "outils" / ".cache_docs_bancaires.json"
_cache = json.loads(CACHE_BANQUE.read_text(encoding="utf-8")) if CACHE_BANQUE.exists() else {}
EXCLUS_BANQUE = []


def _texte_doc(nom: str, b: bytes) -> str:
    e = nom.lower().rsplit(".", 1)[-1]
    if e == "pdf":
        import pymupdf
        pymupdf.TOOLS.mupdf_display_errors(False)
        with pymupdf.open(stream=b, filetype="pdf") as d:
            return "\n".join(p.get_text() for p in d)
    if e in ("xlsx", "xlsm", "docx", "pptx"):
        with zipfile.ZipFile(io.BytesIO(b)) as z:
            return " ".join(re.sub(r"<[^>]+>", "", re.sub(r"</w:p>|</si>|</a:p>", "\n", z.read(n).decode("utf-8", "ignore")))
                            for n in z.namelist() if n.endswith(".xml"))
    if e in ("xls", "doc", "txt", "eml", "csv", "rtf", "htm", "html"):
        return b.decode("latin1") + b.decode("utf-16le", "ignore") + b[1:].decode("utf-16le", "ignore")
    return ""


def _a_banque(nom: str, b: bytes) -> bool:
    if nom.lower().endswith(".zip"):
        with zipfile.ZipFile(io.BytesIO(b)) as z:
            return any(_a_banque(n, z.read(n)) for n in z.namelist()
                       if n.lower().endswith((".pdf", ".xlsx", ".docx", ".xls", ".doc", ".zip")))
    t = _texte_doc(nom, b)
    return sum(1 for rx in RX_BANQUE if rx.search(t)) >= 2


def est_bancaire(f: Path) -> bool:
    if f.suffix.lower() not in (".pdf", ".xlsx", ".xlsm", ".docx", ".pptx", ".xls", ".doc", ".txt", ".eml", ".csv", ".rtf", ".htm", ".html", ".zip"):
        return False
    st = f.stat()
    k = "%s|%d|%d" % (f.relative_to(SRC_DIR).as_posix(), st.st_size, int(st.st_mtime))
    if k not in _cache:
        try:
            _cache[k] = _a_banque(f.name, f.read_bytes())
        except Exception as x:
            print("  (document illisible, vérifier à la main) :", f.name, "-", x)
            return False
    return _cache[k]


def _ignorer(*motifs):
    base = shutil.ignore_patterns(*motifs)

    def f(d, noms):
        out = set(base(d, noms)) | {n for n in noms if est_nda(n)}
        for n in noms:
            p = Path(d) / n
            if n not in out and p.is_file() and est_bancaire(p):
                EXCLUS_BANQUE.append(p.relative_to(SRC_DIR).as_posix())
                out.add(n)
        return out
    return f


def copy_data():
    DATA.mkdir(parents=True, exist_ok=True)
    if SRC_DIR.exists():
        # copie miroir : les fichiers supprimés du dossier source sont aussi retirés de la copie
        # un fichier ouvert (vidéo lue dans un navigateur, aperçu…) ne doit plus bloquer la mise à jour : on l'ignore
        if DST_DIR.exists():
            shutil.rmtree(DST_DIR, ignore_errors=True)

        def _cp(src, dst, **kw):
            try:
                return shutil.copy2(src, dst, **kw)
            except OSError:
                if Path(dst).exists():
                    print("  (fichier verrouillé, copie existante conservée) :", Path(dst).name)
                    return dst
                raise
        shutil.copytree(SRC_DIR, DST_DIR, dirs_exist_ok=True, copy_function=_cp,
                        ignore=_ignorer('~$*', 'desktop.ini', 'Thumbs.db',
                            # jamais sur le site public : captures de conversations/profils, NDA signé, image hors sujet
                            '*capture*recupere 23-12*', 'Seelinkin - image *', 'Sunmi - image 2 (WhatsApp*', 'Catch317C*', 'Diversity - Nancy 1 (Alibaba 23-12).jpg'))
        CACHE_BANQUE.write_text(json.dumps(_cache, ensure_ascii=False), encoding="utf-8")
        for f in sorted(DST_DIR.rglob("*"), key=lambda p: -len(p.parts)):   # noms de fichiers / dossiers
            if masquer(f.name) != f.name:
                f.rename(f.with_name(masquer(f.name)))
        if EXCLUS_BANQUE:
            print("Documents avec coordonnées bancaires, gardés hors du site :")
            for n in EXCLUS_BANQUE:
                print("  -", n)
    if SRC_XLSX.exists():
        copier_excel_masque(SRC_XLSX, DST_XLSX)
    if SRC_TPE.exists():
        copier_excel_masque(SRC_TPE, DST_TPE)


def kind(p: Path) -> str:
    e = p.suffix.lower()
    if e in IMG: return "image"
    if e in VID: return "video"
    if e == ".pdf": return "pdf"
    if e == ".txt": return "texte"
    if e == ".zip": return "archive"
    return "fichier"


def scan_folders():
    out = []
    for d in sorted(p for p in DST_DIR.iterdir() if p.is_dir()):
        files = []
        for f in sorted(d.rglob("*")):
            if not f.is_file():
                continue
            rel = f.relative_to(SITE)
            item = {
                "name": f.name,
                "title": re.sub(r"\.[^.]+$", "", f.name),
                "sub": str(f.parent.relative_to(d)).replace("\\", "/") if f.parent != d else "",
                "kind": kind(f),
                "url": url(rel),
                "size": f.stat().st_size,
            }
            if item["kind"] == "texte":
                try:
                    item["text"] = f.read_text(encoding="utf-8", errors="replace")
                except Exception:
                    item["text"] = ""
            files.append(item)
        m = re.match(r"^(.*?)\s*\((.*)\)\s*$", d.name)
        out.append({
            "id": re.sub(r"[^a-z0-9]+", "-", d.name.lower()).strip("-"),
            "folder": d.name,
            "name": m.group(1) if m else d.name,
            "contact": m.group(2) if m else "",
            "files": files,
        })
    return out


def folder_for(name: str, folders):
    n = (name or "").lower()
    for k, fk in FOLDER_KEYS:
        if k in n:
            for f in folders:
                if fk in f["folder"].lower():
                    return f["id"]
    return None


# articles dont le nom de modèle ne suffit pas pour retrouver leurs fichiers (réf -> mots présents dans le nom du fichier)
EXTRA_TOKENS = {"AK-B068": ["yhn102"], "AK-B060": ["k100-3"], "AK-B076": ["smart coin"], "AK-B081": ["dm-610"], "AK-B051": ["usb-1484", "boitier metal camera"], "AK-B053": ["k8-f24", "f24-7505", "f17h-n150"],
                "AK-B056": ["a01 combine", "a01+d04"], "AK-B064": ["lv4300y", "rd4500r"], "AK-B066": ["xt2010"], "AK-B069": ["yf0501", "yfa501"],
                "AK-B070": ["s1500c"], "AK-B071": ["ky3688h", "ky-pc-n"], "AK-B072": ["d-8635g", "d-8204b"]}


def model_tokens(product: str):
    toks = re.findall(r"[A-Za-z]*\d+[A-Za-z0-9\-]*|[A-Z]{2,}\d*", product or "")
    bad = {"80mm", "58mm", "1000", "500", "400", "50", "10", "11", "13", "14", "15", "16", "3", "6", "4G", "100000046548851"}
    res = []
    for t in toks:
        t = t.strip("-")
        if len(t) < 2 or t.lower() in {b.lower() for b in bad} or t.isdigit() or re.fullmatch(r"\d+(mm|inch)?", t, re.I):
            continue
        if re.search(r"\d", t):
            res.append(t.lower())
    return res


REFS = {}   # {titre de feuille: {"hdr": ligne d'en-tête, "col": colonne « Référence », "rows": {ligne: référence}}}
REF_PREFIX = {"bornes multifonction": "B", "pos & imprimantes": "P", "pos - autres fournisseurs": "A", "devis composants": "K",
              "tableau 1 - pos": "Q", "tableau 2 - imprimantes": "R", "archive anciennes infos": "X"}


def assign_refs(title, prefix, hdr, ref_col, rows_refs):
    """Référence stable par produit : on garde celle déjà écrite dans la colonne « Référence » de l'Excel,
    et on en crée une (AK-B001, AK-T003…) pour les nouvelles lignes. outils/refs.json sert à les écrire dans l'Excel."""
    mx = 0
    for _, e in rows_refs:
        m = re.search(r"(\d+)$", e or "")
        if m:
            mx = max(mx, int(m.group(1)))
    out = {}
    for r, e in rows_refs:
        if e:
            out[r] = e
        else:
            mx += 1
            out[r] = "AK-%s%03d" % (prefix, mx)
    REFS[title] = {"hdr": hdr, "col": ref_col, "rows": {str(r): v for r, v in out.items()}}
    (SITE / "outils" / "refs.json").write_text(json.dumps(REFS, ensure_ascii=False, indent=1), encoding="utf-8")
    return out


REF_MEDIA = DATA / "Photos_par_reference"   # photos / vidéos triées à la main, nommées « RÉFÉRENCE - catégorie - n.ext »
REF_BORNE = re.compile(r"^(BAP|BP|DCR|COK|CM|BIP)\d{3}$")


def add_galleries(sheets):
    """Chaque article borne ne montre que les fichiers portant SA référence (BAP001 -> « BAP001 - … »)."""
    by_ref = {}
    if REF_MEDIA.exists():
        for f in sorted(REF_MEDIA.iterdir(), key=lambda f: [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", f.name)]):
            if f.is_file() and kind(f) in ("image", "video"):
                by_ref.setdefault(f.name.split(" - ")[0], []).append(f)
    for sh in sheets:
        for it in sh["items"]:
            if not REF_BORNE.match(it["ref"]):
                continue
            it["gallery"] = [{"name": f.name, "title": f.stem, "sub": "", "kind": kind(f),
                              "url": url(f.relative_to(SITE)), "size": f.stat().st_size}
                             for f in by_ref.get(it["ref"], [])]


def extract_sheets(folders):
    wb = openpyxl.load_workbook(DST_XLSX if DST_XLSX.exists() else SRC_XLSX)
    EXCEL_IMG.mkdir(parents=True, exist_ok=True)
    sheets = []
    for si, ws in enumerate(wb.worksheets):
        if ws.title.lower().startswith("terminé"):  # feuille récapitulative ajoutée à la fin : pas publiée sur le site
            continue
        sid = "f%d" % (si + 1)
        # photos par ligne (1re image de la ligne)
        photos = {}
        for img in ws._images:
            r = img.anchor._from.row + 1
            if r in photos:
                continue
            ext = "jpg" if (img.format or "").lower() in ("jpeg", "jpg") else "png"
            fn = f"{sid}_r{r}.{ext}"
            (EXCEL_IMG / fn).write_bytes(img._data())
            photos[r] = "assets/excel/" + fn
        # ligne d'en-tête : 1re ligne (parmi les 6 premières) qui contient « Fournisseur » (la feuille « Devis composants » a un titre au-dessus)
        hdr = 1
        for rr in range(1, 7):
            if any(isinstance(c.value, str) and c.value.strip().lower().startswith("fournisseur") for c in ws[rr]):
                hdr = rr
                break
        headers = {c.column: str(c.value).strip() for c in ws[hdr] if c.value}
        col = {}
        for c, h in headers.items():
            hl = h.lower()
            if hl.startswith("fournisseur"): col["supplier"] = c
            elif hl.startswith("contact"): col["contact"] = c
            elif hl.startswith("type") or hl.startswith("catégorie") or hl.startswith("categorie"): col["category"] = c
            elif hl.startswith("produit") or hl.startswith("article"): col["product"] = c
            elif hl.startswith("statut"): col["remarks"] = c
            elif hl.startswith("fichier source"): col["docs"] = c
            elif hl.startswith("caract"): col["specs"] = c
            elif hl.startswith("remarque"): col["remarks"] = c
            elif hl.startswith("prochaine"): col["next"] = c
            elif hl in ("référence", "reference", "réf", "ref"): col["ref"] = c
            elif hl.startswith("lien"): col["link"] = c
            elif hl.startswith("documents"): col["docs"] = c
        role_cols = set(col.values())
        groups, items, legend = [], [], []
        current = None
        in_legend = False
        for r in range(hdr + 1, ws.max_row + 1):
            b = ws.cell(r, col.get("supplier", 2))
            vals = {c: ws.cell(r, c).value for c in headers}
            filled = [c for c, v in vals.items() if v not in (None, "")]
            if not filled:
                continue
            bval = str(b.value or "").strip()
            if bval.upper().startswith("LÉGENDE") or bval.upper().startswith("LEGENDE"):
                in_legend = True
                continue
            if in_legend:
                # un titre de section en MAJUSCULES (ex. « CANDIDATS TROUVÉS SUR INTERNET », « COMPOSANTS BORNE ») après la légende = nouvelle section d'articles
                letters = [ch for ch in bval[:14] if ch.isalpha()]
                if filled == [col.get("supplier", 2)] and len(letters) >= 6 and all(ch.isupper() for ch in letters):
                    in_legend = False
                    current = {"id": f"{sid}-g{len(groups)+1}", "title": bval}
                    groups.append(current)
                    continue
                if not (ws.cell(r, col.get("product", 5)).value or ws.cell(r, col.get("contact", 3)).value) or len(legend) < 7 and filled == [col.get("supplier", 2)]:
                    legend.append(bval)
                    continue
                in_legend = False   # ligne d'article après la légende (ex. fournisseur ajouté à la main)
            if hdr > 1 and filled == [1]:   # note de bas de page (feuille « Devis composants »)
                continue
            if filled == [col.get("supplier", 2)]:
                current = {"id": f"{sid}-g{len(groups)+1}", "title": bval}
                groups.append(current)
                continue
            if current is None:
                current = {"id": f"{sid}-g1", "title": ("Composants de borne (devis pour 20 pièces)" if ws.title.lower() == "devis composants" else "Fournisseurs contactés sur Alibaba")}
                groups.append(current)
            fill = (b.fill.fgColor.rgb or "") if b.fill and b.fill.fgColor else ""
            fill = fill if isinstance(fill, str) else ""
            status = STATUS.get(fill.upper(), "autre")
            nxt = str(vals.get(col.get("next"), "") or "")
            ecarte = bool(b.font and b.font.strike) or "écarté" in nxt.lower()
            link_cell = ws.cell(r, col["link"]) if "link" in col else None
            # fournisseur situé en Tunisie : mention « FOURNISSEUR EN TUNISIE » dans une cellule de la ligne
            tn = bool(re.search(r"fournisseur en tunisie", " ".join(str(x or "") for x in vals.values()), re.I))
            ecarte_why = ""
            if ecarte:
                why_re = re.compile(r"écart|ecart|inutile|ne supporte pas|non dispon|pas disponible|devise|hors budget|refus|décision|decision|pas de ce", re.I)
                for src in (nxt, str(vals.get(col.get("remarks"), "") or "")):
                    for part in re.split(r"\s\|\s|(?<=[.;])\s", src):
                        if why_re.search(part):
                            ecarte_why = part.strip()[:260]
                            break
                    if ecarte_why:
                        break
            fields = []
            for c, h in sorted(headers.items()):
                if c in role_cols or h.lower() in ("photo", "n"):
                    continue
                v = vals.get(c)
                if v not in (None, ""):
                    fields.append({"label": h, "value": str(v)})
            supplier = str(vals.get(col.get("supplier"), "") or "")
            product = str(vals.get(col.get("product"), "") or "")
            items.append({
                "id": f"{sid}-r{r}",
                "row": r,
                "group": current["id"],
                "supplier": supplier,
                "contact": str(vals.get(col.get("contact"), "") or ""),
                "category": str(vals.get(col.get("category"), "") or ""),
                "product": product,
                "specs": str(vals.get(col.get("specs"), "") or ""),
                "remarks": str(vals.get(col.get("remarks"), "") or ""),
                "next": nxt,
                "linkText": str(link_cell.value or "") if link_cell else "",
                "link": (link_cell.hyperlink.target if link_cell is not None and link_cell.hyperlink and str(link_cell.hyperlink.target).startswith("http") else ""),
                "docs": str(vals.get(col.get("docs"), "") or ""),
                "photo": photos.get(r, ""),
                "status": status,
                "ecarte": ecarte,
                "ecarteWhy": ecarte_why,
                "tn": tn,
                "folder": folder_for(supplier, folders),
                "tokens": model_tokens(product),
                "fields": fields,
            })
        pref = REF_PREFIX.get(ws.title.strip().lower(), "F%d" % (si + 1))
        rmap = assign_refs(ws.title, pref, hdr, col.get("ref") or (max(headers) + 1 if headers else 1),
                           [(it["row"], str(ws.cell(it["row"], col["ref"]).value or "").strip() if "ref" in col else "") for it in items])
        for it in items:
            it["ref"] = rmap[it["row"]]
            it["tokens"] = it["tokens"] + EXTRA_TOKENS.get(it["ref"], [])
        sheets.append({"id": sid, "title": ws.title, "groups": groups, "items": items, "legend": legend})
    # la feuille « Devis composants » n'a pas de photos : on reprend celle du même fournisseur dans les autres feuilles
    by_sup = {}
    for sh in sheets:
        for it in sh["items"]:
            k = _norm(it["supplier"])[:10]
            if it["photo"] and k and k not in by_sup:
                by_sup[k] = it["photo"]
    for sh in sheets:
        if sh["title"].lower() == "devis composants":
            for it in sh["items"]:
                if not it["photo"]:
                    it["photo"] = by_sup.get(_norm(it["supplier"])[:10], "")
    return sheets


# ----------------------------------------------------------------------------
#  Page « TPE non bancaires »  (tableau Proforma_TPE_non_bancaires)
# ----------------------------------------------------------------------------
def _norm(s):
    import unicodedata
    s = unicodedata.normalize("NFD", str(s or "").lower())
    return "".join(c for c in s if not unicodedata.combining(c))


TPE_CATS = [  # (id, titre affiché)
    ("devis", "Devis / proforma"),
    ("packing", "Packing list"),
    ("brochure", "Brochure / fiche technique"),
    ("msds", "MSDS batterie"),
    ("un383", "UN38.3 (test batterie)"),
    ("transport", "Certificat transport batterie (aérien / maritime)"),
    ("certif", "Certificats paiement (EMV / PCI)"),
    ("photo", "Photos et captures"),
    ("video", "Vidéos"),
]


BATTERY_ALIAS = {"t2n": ["t1"]}  # modèle -> noms de batterie équivalents dans les fichiers MSDS / UN38.3


def _tpe_cat(f):
    n = _norm(f["name"])
    if f["kind"] == "image":
        return "photo"
    if f["kind"] == "video":
        return "video"
    if f["kind"] not in ("pdf", "fichier"):
        return None
    if "msds" in n:
        return "msds"
    if re.search(r"un ?38", n):
        return "un383"
    if re.search(r"transport (aerien|maritime)|air freight|ocean freight|\bair\b", n):
        return "transport"
    if re.search(r"certificat|certificate", n):
        return "certif"
    if re.search(r"packing|\bpl\b", n):
        return "packing"
    if re.search(r"devis|quotation|quote|proforma|\bpi\b", n):
        return "devis"
    if re.search(r"datasheet|fiche|brochure|spec|\bpb\b|catalogue|\.pdf$", n):
        return "brochure"
    return None


def _num(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def extract_tpe(folders):
    """Lit le tableau Proforma_TPE_non_bancaires et rattache à chaque fournisseur ses documents."""
    if not DST_TPE.exists():
        return None
    wbv = openpyxl.load_workbook(DST_TPE, data_only=True)
    ws = wbv.worksheets[0]
    ws2 = wbv.worksheets[1] if len(wbv.worksheets) > 1 else None
    title = str(ws["A1"].value or "TPE non bancaires")
    # colonnes de la feuille 1 par mot-clé d'en-tête
    keys = [("supplier", "fournisseur"), ("contact", "contact"), ("model", "modele"), ("qty", "quantite"),
            ("price", "prix unitaire"), ("incoterm", "incoterm"), ("total", "total"), ("doctype", "type de document"),
            ("docdate", "date du document"), ("file", "fichier"), ("warranty", "garantie"), ("sav", "sav"),
            ("softpos", "softpos"), ("certs", "certificats"), ("delay", "delai"), ("status", "statut"),
            ("remarks", "remarques"), ("hs", "code sh"), ("packing", "packaging"), ("brochure", "brochure"),
            ("battery", "batterie"), ("ref", "reference")]
    col = {}
    for c in range(1, ws.max_column + 1):
        h = _norm(ws.cell(3, c).value)
        for k, kw in keys:
            if k not in col and h.startswith(kw):
                col[k] = c
    # feuille 2 : transport
    t2 = {}
    if ws2:
        h2 = {_norm(ws2.cell(1, c).value): c for c in range(1, ws2.max_column + 1) if ws2.cell(1, c).value}
        def c2(*kws):
            for h, c in h2.items():
                if all(k in h for k in kws):
                    return c
            return None
        cs = dict(rank=c2("rang"), sup=c2("fournisseur"), hs=c2("code sh"), pcs=c2("pcs", "carton"), size=c2("taille"),
                  gw=c2("poids brut", "carton"), nb=c2("nb cartons"), kg=c2("poids brut total"), vol=c2("volume"),
                  note=c2("statut"), bat=c2("batterie"), air=c2("transport aerien"))
        for r in range(2, ws2.max_row + 1):
            sup = ws2.cell(r, cs["sup"]).value if cs["sup"] else None
            if not sup:
                continue
            g = lambda k: (ws2.cell(r, cs[k]).value if cs.get(k) else None)
            t2[str(sup).strip()] = {"rank": g("rank"), "hs": g("hs"), "pcs": g("pcs"), "size": g("size"), "gw": g("gw"),
                                    "nb": g("nb"), "kg": g("kg"), "vol": g("vol"), "note": g("note"), "bat": g("bat"), "air": g("air")}
    photo_dir = next((f for f in folders if f["folder"].lower().startswith("photos tpe")), None)
    out = []
    for r in range(4, ws.max_row + 1):
        sup = ws.cell(r, col["supplier"]).value
        if not sup or str(sup).strip().lower().startswith(("légende", "legende")):
            break
        v = lambda k: ws.cell(r, col[k]).value if k in col else None
        model = str(v("model") or "")
        price = _num(v("price"))
        qty = _num(v("qty")) or 500
        total = _num(v("total"))
        if total is None and price is not None:
            total = price * qty
        # jeton du modèle (T2N, Q7, i9200, CS30, R330, P300, M1, V3, HSP500)
        mt = re.match(r"\s*([A-Za-z0-9\-]+)", model)
        token = (mt.group(1).lower() if mt else "")
        fid = folder_for(str(sup), folders)
        fol = next((f for f in folders if f["id"] == fid), None)
        files = {k: [] for k, _ in TPE_CATS}
        if fol and token:
            def has_tok(f):
                return token in _norm(f["name"]).replace(" ", "")
            cand = [dict(f, cat=_tpe_cat(f)) for f in fol["files"]
                    if not re.search(r"bancaire", _norm(f["name"])) or re.search(r"non[ -]?banc|non[ -]?financ", _norm(f["name"]))]
            cand = [f for f in cand if f["cat"]]
            for cat, _ in TPE_CATS:
                lst = [f for f in cand if f["cat"] == cat]
                tok = [f for f in lst if has_tok(f)]
                if cat in ("msds", "un383") and token in BATTERY_ALIAS:
                    # même batterie sous un autre nom de modèle (ex. T2N = batterie « T1 », confirmé par Joy 01/12)
                    tok += [f for f in lst if f not in tok and any(a in _norm(f["name"]).replace(" ", "") for a in BATTERY_ALIAS[token])]
                if cat in ("devis", "packing"):
                    lst = tok or lst          # devis/PL du fournisseur si aucun ne cite le modèle
                else:
                    lst = tok                 # le reste : seulement les fichiers qui citent le modèle
                files[cat] = [{k: f[k] for k in ("name", "title", "kind", "url", "size")} for f in lst]
        # photo principale : dossier « Photos TPE non bancaires par modèle »
        cover = ""
        if photo_dir and token:
            for f in photo_dir["files"]:
                if f["kind"] == "image" and token in _norm(f["name"]).replace(" ", ""):
                    cover = f["url"]
                    break
        if not cover and files["photo"]:
            cover = files["photo"][0]["url"]
        sheet2 = t2.get(str(sup).strip(), {})
        out.append({
            "id": "tpe-" + re.sub(r"[^a-z0-9]+", "-", _norm(sup)).strip("-"),
            "row": r,
            "supplier": str(sup),
            "brand": (fol["name"].split()[0] if fol else re.sub(r"\s*\(.*$", "", str(sup)).strip()),
            "contact": str(v("contact") or ""),
            "tn": bool(re.search(r"fournisseur en tunisie", str(v("contact") or "") + " " + str(v("remarks") or ""), re.I)),
            "model": model,
            "token": token,
            "qty": int(qty),
            "price": price,
            "priceText": str(v("price") or ""),
            "incoterm": str(v("incoterm") or ""),
            "total": total,
            "doctype": str(v("doctype") or ""),
            "docdate": str(v("docdate") or ""),
            "warranty": str(v("warranty") or ""),
            "sav": str(v("sav") or ""),
            "softpos": str(v("softpos") or ""),
            "certs": str(v("certs") or ""),
            "delay": str(v("delay") or ""),
            "status": str(v("status") or ""),
            "remarks": str(v("remarks") or ""),
            "hs": str(v("hs") or ""),
            "packing": str(v("packing") or ""),
            "brochureText": str(v("brochure") or ""),
            "battery": str(v("battery") or ""),
            "t2": {k: (x if x is not None else "") for k, x in sheet2.items()},
            "cover": cover,
            "folder": fid,
            "files": files,
        })
    rmap = assign_refs(ws.title, "T", 3, col.get("ref") or (max(c for c in range(1, ws.max_column + 1) if ws.cell(3, c).value) + 1),
                       [(x["row"], str(ws.cell(x["row"], col["ref"]).value or "").strip() if "ref" in col else "") for x in out])
    for x in out:
        x["ref"] = rmap[x["row"]]
    # ordre : d'abord ceux qui ont un prix (du moins cher au plus cher), puis les autres
    out.sort(key=lambda x: (x["price"] is None, x["price"] if x["price"] is not None else 0))
    for i, x in enumerate([x for x in out if x["price"] is not None], 1):
        x["rank"] = i
    return {
        "title": title,
        "excel": "data/" + quote(DST_TPE.name),
        "updated": __import__("datetime").datetime.fromtimestamp(SRC_TPE.stat().st_mtime if SRC_TPE.exists() else DST_TPE.stat().st_mtime).strftime("%d/%m/%Y %H:%M"),
        "cats": TPE_CATS,
        "suppliers": out,
    }


def devis_assets():
    """Logo Paypos pour le générateur de devis (chiffrés avec les autres données du site)."""
    d = SITE / "outils" / "devis_assets"
    out = {}
    for k in ("logo",):
        f = d / (k + ".jpg")
        if f.exists():
            out[k] = base64.b64encode(f.read_bytes()).decode("ascii")
    return out


def get_password(new=False):
    """Mot de passe du site : variable AKEED_SITE_PASSWORD, sinon outils\\.motdepasse, sinon on le demande."""
    env = os.environ.get("AKEED_SITE_PASSWORD")
    if env:
        return env
    if not new and PWD_FILE.exists():
        pwd = PWD_FILE.read_text(encoding="utf-8").strip()
        if pwd:
            return pwd
    print("\n=== Mot de passe du site ===")
    print("(rien ne s'affiche pendant la saisie, c'est normal)")
    while True:
        p1 = getpass.getpass("Nouveau mot de passe : ")
        if len(p1) < 8:
            print("  -> au moins 8 caractères, recommence.")
            continue
        if getpass.getpass("Confirmer le mot de passe : ") != p1:
            print("  -> les deux mots de passe sont différents, recommence.")
            continue
        break
    PWD_FILE.write_text(p1, encoding="utf-8")
    print("Mot de passe enregistré sur ce PC (outils\\.motdepasse, jamais envoyé sur GitHub).\n")
    return p1


def encrypt(plain: bytes, password: str) -> dict:
    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
    salt, iv = os.urandom(16), os.urandom(12)
    key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=PBKDF2_ITER).derive(password.encode("utf-8"))
    ct = AESGCM(key).encrypt(iv, plain, None)
    b64 = lambda b: base64.b64encode(b).decode("ascii")
    return {"v": 1, "iter": PBKDF2_ITER, "salt": b64(salt), "iv": b64(iv), "data": b64(ct)}


def main():
    copy_data()
    folders = scan_folders()
    sheets = extract_sheets(folders)
    add_galleries(sheets)
    tpe = extract_tpe(folders)
    # photo de repli : couverture TPE de la meme marque (Centerm, Topwise, HPRT, Westarpos...)
    covers = {_norm(t["brand"])[:6]: t["cover"] for t in tpe.get("suppliers", []) if t.get("cover")}
    for sh in sheets:
        for it in sh["items"]:
            if not it["photo"]:
                it["photo"] = covers.get(_norm(it["supplier"])[:6], "")
    data = {
        "generated": __import__("datetime").datetime.now().strftime("%d/%m/%Y %H:%M"),
        "excel": "data/" + quote(DST_XLSX.name),
        "sheets": sheets,
        "folders": folders,
        "tpe": tpe,
        "devisAssets": devis_assets(),
    }
    js_dir = SITE / "assets" / "js"
    js_dir.mkdir(parents=True, exist_ok=True)
    payload = masquer(json.dumps(data, ensure_ascii=False, separators=(",", ":"))).encode("utf-8")
    enc = encrypt(payload, get_password("--nouveau-mot-de-passe" in sys.argv))
    (js_dir / "data.enc.js").write_text("window.SITE_ENC = " + json.dumps(enc) + ";\n", encoding="utf-8")
    old_plain = js_dir / "data.js"
    if old_plain.exists():
        old_plain.unlink()  # ancienne version NON chiffrée
    n = sum(len(s["items"]) for s in sheets)
    nf = sum(len(f["files"]) for f in folders)
    print(f"OK : {len(sheets)} feuilles, {n} articles, {len(folders)} fournisseurs, {nf} fichiers")


if __name__ == "__main__":
    main()
