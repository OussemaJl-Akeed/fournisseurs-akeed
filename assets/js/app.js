/* Akeed · Fournisseurs — Prod by Oussema Jl */
// démarré par auth.js une fois les données déchiffrées avec le mot de passe
window.AKEED_START = function (D) {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const view = $("#view");
  const LOCAL = location.protocol === "file:"; // le listing de dossier ne marche qu'en local

  /* ---------- icons ---------- */
  const I = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/></svg>',
    sheet: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/></svg>',
    folder: '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    media: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 8"/></svg>',
    image: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 8"/></svg>',
    video: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>',
    pdf: '<svg viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 14h8M8 17h5"/></svg>',
    text: '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    zip: '<svg viewBox="0 0 24 24"><path d="M21 8v13H3V8M1 3h22v5H1zM10 12h4"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    flag: '<svg viewBox="0 0 24 24"><path d="M4 22V4M4 4h13l-2 4 2 4H4"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    box: '<svg viewBox="0 0 24 24"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
    users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/></svg>',
    dl: '<svg viewBox="0 0 24 24"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg>',
    devis: '<svg viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
    tpe: '<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M9 6h6M9 10h2M13 10h2M9 13h2M13 13h2M9 16h6"/></svg>',
  };

  /* ---------- helpers ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const linkify = (s) => esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  const fmtSize = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + " Mo" : Math.max(1, Math.round(n / 1024)) + " Ko";
  const shortProduct = (p) => String(p || "").replace(/\s*\((?:ID|annonce)[^)]*\)\s*/gi, " ").trim();
  /* panier de devis : données d'un article (nom modifiable + quelques caractéristiques) */
  const cartData = (it) => ({ id: it.id, name: shortProduct(it.product) || it.category || it.supplier, lines: String(it.specs || "").split(/\s*\|\|\s*|\s+;\s+/).map((x) => x.trim()).filter(Boolean).slice(0, 4).map((x) => x.slice(0, 80)) });
  const initials = (n) => n.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  const STATUS_LABEL = { termine: "Terminé", partiel: "Infos partielles", attente: "En attente", ecarte: "Écarté", autre: "—" };
  const STATUS_COLOR = { termine: "var(--ok)", partiel: "var(--warn)", attente: "var(--bad)", ecarte: "var(--grey)", autre: "var(--grey)" };
  const st = (it) => (it.ecarte ? "ecarte" : it.status);
  const badge = (it) => `<span class="badge s-${st(it)}">${STATUS_LABEL[st(it)]}</span>`;
  /* étiquettes devant le nom : fournisseur en Tunisie (vert) / modèle écarté (rouge) + raison */
  const refKey = (o) => (o && o.ref ? o.ref + " " + o.ref.replace(/-/g, "") : "");
  const refTag = (o) => (o && o.ref ? `<span class="ref-tag" title="Référence produit (recherche / assistant)">${esc(o.ref)}</span>` : "");
  const tnTag = (o) => (o && o.tn ? `<span class="tn-tag">TUNISIE</span>` : "");
  const ecTag = (it) => (it && it.ecarte ? `<span class="ec-tag" title="${esc(it.ecarteWhy || "Écarté")}">ÉCARTÉ</span>` : "");
  const ecWhy = (it) => (it && it.ecarte ? `<div class="ec-why">Raison : ${esc(it.ecarteWhy || "non précisée dans le tableau (voir remarques)")}</div>` : "");

  /* ---------- index ---------- */
  const items = [], byId = {}, folders = {}, sheetsById = {};
  D.folders.forEach((f) => { folders[f.id] = f; f.items = []; });
  D.sheets.forEach((s) => {
    sheetsById[s.id] = s;
    s.groupsById = {};
    s.groups.forEach((g) => (s.groupsById[g.id] = g));
    s.items.forEach((it) => {
      it.sheet = s.id;
      items.push(it);
      byId[it.id] = it;
      if (it.folder && folders[it.folder]) folders[it.folder].items.push(it);
      it.media = mediaFor(it);
      if (window.BORNES && window.BORNES.photos && window.BORNES.photos[it.id]) it.photo = window.BORNES.photos[it.id];
      it.cover = it.photo || (it.media.own.find((m) => m.kind === "image" && /photo|borne|usine/i.test(m.name)) || it.media.own.find((m) => m.kind === "image") || {}).url || "";
      it.firstPrice = (it.fields.find((f) => /^devis/i.test(f.label) && !/^(en attente|à demander|a demander)/i.test(f.value)) || it.fields.find((f) => /prix/i.test(f.label) && !/^(en attente|à demander|pas de prix|non indiqué)/i.test(f.value)) || it.fields.find((f) => /prix/i.test(f.label)) || {});
    });
  });
  const ALLCATS = ((window.BORNES && window.BORNES.categories) || []).map((c) => Object.assign({ variants: [] }, c));
  /* fournisseur d'un produit : marque, société (nom Excel) et site web */
  const SUPS = ((window.BORNES && window.BORNES.suppliers) || []).map((s) => Object.assign({ re: new RegExp(s.m, "i") }, s));
  function supInfo(it) {
    const s = SUPS.find((x) => x.re.test(it.supplier));
    const company = String(it.supplier || "").replace(/\s*\((?:site|https?)[^)]*\)\s*$/i, "").trim();
    const url = s && s.site ? "https://" + s.site : "";   // site officiel uniquement (jamais de lien Alibaba)
    const label = s && s.site ? s.site.replace(/\/$/, "") + (s.check ? " (à confirmer)" : "") : "";
    return { brand: s ? s.brand : "", company, url, label };
  }
  function supBlock(it, noLink) {
    const i = supInfo(it);
    if (noLink) return `<div class="supinfo">${refTag(it)}${ecTag(it)}${tnTag(it)}${i.brand ? `<b>${esc(i.brand)}</b>` : ""}<span>${esc(i.company)}</span>${i.label ? `<small>${esc(i.label)}</small>` : ""}${ecWhy(it)}</div>`;
    return `<div class="supinfo">${refTag(it)}${ecTag(it)}${tnTag(it)}${i.brand ? `<b>${esc(i.brand)}</b>` : ""}<span>${esc(i.company)}</span>${ecWhy(it)}${i.url ?`<a href="${esc(i.url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${I.link} ${esc(i.label)}</a>` : `<em>site non indiqué</em>`}</div>`;
  }
  const BCATS = ALLCATS.filter((c) => !c.tpe);   // familles de bornes / accessoires
  const TCATS = ALLCATS.filter((c) => c.tpe);    // TPE bancaires
  const allFiles = D.folders.flatMap((f) => f.files.map((x) => Object.assign({ folder: f }, x)));

  function isVisual(x) { return x.kind === "image" || x.kind === "video"; }
  /* bornes : uniquement les photos / vidéos portant la référence de l'article ; les documents viennent du dossier fournisseur */
  function mediaFor(it) {
    const m = folderMedia(it);
    const docs = (l) => l.filter((x) => !isVisual(x));
    if (it.gallery) return { own: it.gallery.concat(docs(m.own)), other: docs(m.other) };
    // autres articles : aucune photo « au hasard » quand aucun fichier ne porte le nom du modèle
    if (m.all) return { own: docs(m.own), other: docs(m.other), all: true };
    return { own: m.own, other: docs(m.other) };
  }
  function folderMedia(it) {
    const f = it.folder && D.folders.find((x) => x.id === it.folder);
    if (!f) return { own: [], other: [] };
    const hit = (x, toks) => toks.some((t) => norm(x.name).replace(/\s+/g, "").includes(t.replace(/\s+/g, "")));
    const toks = (it.tokens || []).filter((t) => t.length >= 2);
    const own = toks.length ? f.files.filter((x) => hit(x, toks)) : [];
    if (own.length) return { own, other: f.files.filter((x) => !own.includes(x)) };
    // aucun fichier au nom du modèle : on ne garde que les fichiers non réclamés par un AUTRE modèle du même fournisseur
    const sibs = D.sheets.flatMap((sh) => sh.items).filter((x) => x.folder === it.folder && x.product !== it.product);
    const claimed = (x) => sibs.some((sb) => { const t = (sb.tokens || []).filter((k) => k.length >= 2); return t.length && hit(x, t); });
    const mine = f.files.filter((x) => !claimed(x));
    return { own: mine, other: f.files.filter((x) => !mine.includes(x)), all: true };
  }

  /* ---------- theme ---------- */
  const root = document.documentElement;
  try { const t = localStorage.getItem("akeed-theme"); if (t) root.dataset.theme = t; } catch (e) {}
  $("#themeBtn").onclick = () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("akeed-theme", root.dataset.theme); } catch (e) {}
  };
  if (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";

  /* ---------- sidebar ---------- */
  function buildNav() {
    let h = D.tpe ? `<a class="nav-tpe" href="#/tpe" data-r="tpe">${I.tpe}<span><small>Demande de Khatib</small>TPE non bancaires</span></a>` : "";
    const KS = D.sheets.find((s) => /khatib/i.test(s.title));
    if (KS) h += `<a class="nav-devis" href="#/feuille/${KS.id}" data-r="sheet-${KS.id}">${I.sheet}<span><small>Demande de Khatib</small>Devis Khatib · composants (${KS.items.length})</span></a>`;
    h += `<a class="nav-devis" href="#/devis" data-r="devis">${I.devis}<span><small>Paypos</small>Créer un devis (PDF)</span></a>`;
    FGROUPS.forEach((g) => {
      h += `<div class="nav-label"${g.id === "tpe" ? ' style="padding-top:4px"' : ""}>${esc(g.label)}</div>`;
      h += `<a href="#/cat/${g.id}/tous" data-r="cat-${g.id}-tous">${g.id === "tpe" ? I.tpe : I.grid} Tous <span class="count">${fItems(g, g.filters[0]).length}</span></a>`;
      g.filters.slice(1).forEach((f) => {
        h += `<a href="${f.href || "#/cat/" + g.id + "/" + f.id}" data-r="${f.href ? "tpe-list" : "cat-" + g.id + "-" + f.id}">${esc(f.title)} <span class="count">${f.count ? f.count() : fItems(g, f).length}</span></a>`;
      });
    });
    { const c = catById("peripheriques");
      if (c) {
        h += `<div class="nav-label">Accessoires</div>`;
        h += `<a href="#/bornes/${c.id}" data-r="borne-${c.id}"><span class="bnum">${esc(c.num)}</span> ${esc(c.title)} <span class="count">${catItems(c).length}</span></a>`;
        if (c.variants.length > 1) h += `<div class="sub" data-sub="b-${c.id}">` + c.variants.map((v) => `<a href="#/bornes/${c.id}/${v.id}" data-r="bv-${c.id}-${v.id}">${esc(v.title)}</a>`).join("") + `</div>`;
      } }
    h += `<div class="nav-label">Suivi</div>`;
    h += `<a href="#/tableau" data-r="home">${I.home} Tableau de bord</a>`;
    h += `<div class="nav-label">Feuilles Excel</div>`;
    D.sheets.forEach((s) => {
      h += `<a href="#/feuille/${s.id}" data-r="sheet-${s.id}">${I.sheet} ${esc(s.title)} <span class="count">${s.items.length}</span></a>`;
      h += `<div class="sub" data-sub="${s.id}">` + s.groups.map((g) => `<a href="#/feuille/${s.id}/${g.id}" data-r="grp-${g.id}">${esc(groupTitle(g.title))}</a>`).join("") + `</div>`;
    });
    h += `<div class="nav-label">Dossiers</div>`;
    h += `<a href="#/fournisseurs" data-r="folders">${I.users} Fournisseurs <span class="count">${D.folders.length}</span></a>`;
    h += `<a href="#/medias" data-r="medias">${I.media} Médiathèque <span class="count">${allFiles.length}</span></a>`;
    $("#nav").innerHTML = h;
  }
  const groupTitle = (t) => t.split(/ – https?:/)[0].replace(/\s+–\s+contacté.*$/i, "").replace(/\s+–\s+pas encore.*$/i, "");
  function setActive(key, sheet) {
    document.querySelectorAll("#nav a").forEach((a) => a.classList.toggle("active", !!(a.dataset.r === key || (sheet && a.dataset.r === "sheet-" + sheet && !key.startsWith("grp")))));
    document.querySelectorAll("#nav .sub").forEach((s) => (s.style.display = s.dataset.sub === sheet ? "" : "none"));
  }
  const crumbs = (arr) => ($("#crumbs").innerHTML = arr.map((c, i) => (i < arr.length - 1 && c[1] ? `<a href="${c[1]}">${esc(c[0])}</a>` : `<b>${esc(c[0])}</b>`)).join('<span class="sep">/</span>'));

  /* ---------- components ---------- */
  function articleCard(it) {
    const m = it.media.own.concat(it.media.other);
    const n = (k) => m.filter((x) => x.kind === k).length;
    const meta = [["image", I.image], ["video", I.video], ["pdf", I.pdf]].filter(([k]) => n(k)).map(([k, ic]) => `<span>${ic}${n(k)}</span>`).join("");
    return `<a class="card acard ${it.ecarte ? "ecarte" : ""}" href="#/article/${it.id}">
      <div class="media">${it.cover ? `<img loading="lazy" src="${it.cover}" alt="">` : `<div class="ph">${I.box}</div>`}${badge(it)}<span class="rowno">L${it.row}</span>${AKEED_CART.mini(cartData(it))}</div>
      <div class="body">
        ${supBlock(it, true)}
        <h3>${esc(shortProduct(it.product) || it.category)}</h3>
        <div class="cat">${esc(it.category)}</div>
        ${it.firstPrice.value ? `<div class="price"><b>${esc(it.firstPrice.label)} :</b> ${esc(it.firstPrice.value)}</div>` : ""}
        ${meta ? `<div class="meta">${meta}</div>` : ""}
      </div></a>`;
  }
  function mediaTile(f, list, idx) {
    let th;
    if (f.kind === "image") th = `<div class="th"><img loading="lazy" src="${f.url}" alt=""></div>`;
    else if (f.kind === "video") th = `<div class="th"><video preload="metadata" muted src="${f.url}#t=0.5"></video><div class="play"><span>${I.play}</span></div><span class="tag-kind">VIDÉO</span></div>`;
    else if (f.kind === "pdf") th = `<div class="th doc"><div class="big">${I.pdf}PDF</div></div>`;
    else if (f.kind === "texte") th = `<div class="th txt"><div class="big">${I.text}MESSAGE</div></div>`;
    else th = `<div class="th zip"><div class="big">${I.zip}${esc((f.name.split(".").pop() || "").toUpperCase())}</div></div>`;
    const attrs = f.kind === "pdf" || f.kind === "archive" || f.kind === "fichier" ? `href="${f.url}" target="_blank" rel="noopener"` : `href="javascript:void 0" data-media="${idx}"`;
    return `<a class="card mtile" ${attrs}>${th}<div class="cap"><span class="n">${esc(f.title)}</span><small>${f.sub ? esc(f.sub) + " · " : ""}${fmtSize(f.size)}${f.kind === "pdf" ? " · ouvrir le PDF" : ""}</small></div></a>`;
  }
  let currentList = [];
  function gallery(list) {
    const base = currentList.length;
    currentList = currentList.concat(list);
    return `<div class="gallery">${list.map((f, i) => mediaTile(f, list, base + i)).join("")}</div>`;
  }
  function section(title, n, extra = "") {
    return `<div class="section"><h2>${title}</h2>${n != null ? `<span class="n">${n}</span>` : ""}<div class="line"></div>${extra}</div>`;
  }
  function statusBar(list) {
    const c = {};
    list.forEach((it) => (c[st(it)] = (c[st(it)] || 0) + 1));
    const order = ["termine", "partiel", "attente", "ecarte"];
    return `<div class="bar">${order.filter((k) => c[k]).map((k) => `<span title="${STATUS_LABEL[k]} : ${c[k]}" style="width:${(c[k] / list.length) * 100}%;background:${STATUS_COLOR[k]}"></span>`).join("")}</div>
      <div class="legend">${order.filter((k) => c[k]).map((k) => `<span><i style="background:${STATUS_COLOR[k]}"></i>${STATUS_LABEL[k]} ${c[k]}</span>`).join("")}</div>`;
  }

  /* ---------- views ---------- */
  function vHome() {
    setActive("home");
    crumbs([["Tableau de bord"]]);
    const k = (kind) => allFiles.filter((f) => f.kind === kind).length;
    const stat = (ic, v, l, g) => `<div class="card stat"><div class="ic ${g ? "g" : ""}">${ic}</div><div><div class="v">${v}</div><div class="l">${l}</div></div></div>`;
    const actives = items.filter((it) => !it.ecarte && it.status !== "termine" && it.next).sort((a, b) => ({ partiel: 0, attente: 1 }[a.status] ?? 2) - ({ partiel: 0, attente: 1 }[b.status] ?? 2));
    const seen = new Set();
    const nextList = actives.filter((it) => { const key = it.supplier + "|" + it.next; if (seen.has(key)) return false; seen.add(key); return true; }).slice(0, 9);
    const vids = allFiles.filter((f) => f.kind === "video");
    currentList = [];
    view.innerHTML = `
      ${tpeBanner()}
      <section class="hero">
        <img class="hero-icon" src="assets/img/icon-akeed.png" alt="">
        <h1>Suivi des fournisseurs — Bornes multifonction, POS &amp; imprimantes</h1>
        <p>Toutes les feuilles du tableau Excel, chaque article avec ses photos, vidéos, fiches PDF, messages envoyés et l'historique des échanges avec chaque fournisseur.</p>
        <div class="actions">
          ${D.sheets.map((s) => `<a class="btn" href="#/feuille/${s.id}">${I.sheet} ${esc(s.title)}</a>`).join("")}
          <a class="btn" href="#/fournisseurs">${I.users} Fournisseurs</a>
        </div>
      </section>
      <div class="stats">
        ${stat(I.box, items.length, "Articles suivis")}
        ${stat(I.users, new Set(items.map((i) => i.supplier)).size, "Fournisseurs (Excel)", 1)}
        ${stat(I.image, k("image"), "Photos")}
        ${stat(I.video, k("video"), "Vidéos", 1)}
        ${stat(I.pdf, k("pdf"), "Documents PDF")}
        ${stat(I.text, k("texte"), "Messages", 1)}
      </div>
      ${section("Feuilles du tableau", D.sheets.length)}
      <div class="sheet-cards">${D.sheets.map((s) => `
        <a class="card sheet-card" href="#/feuille/${s.id}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h3>${esc(s.title)}</h3><span class="chip">${s.items.length} articles</span></div>
          <div class="thumbs">${s.items.filter((i) => i.photo).slice(0, 6).map((i) => `<img loading="lazy" src="${i.photo}" alt="">`).join("")}</div>
          ${statusBar(s.items)}
          <div style="font-size:12.5px;color:var(--muted)">${s.groups.map((g) => esc(groupTitle(g.title))).join(" · ")}</div>
        </a>`).join("")}
      </div>
      <div class="grid-2">
        <div>
          ${section("Prochaines étapes", nextList.length)}
          <div class="card next-list">${nextList.map((it) => `
            <a class="next-item" href="#/article/${it.id}">
              ${it.cover ? `<img loading="lazy" src="${it.cover}" alt="">` : `<div class="ph">${I.box}</div>`}
              <div><div class="t">${esc(it.next)}</div><div class="d">${esc(it.supplier)} — ${esc(shortProduct(it.product))}</div></div>
              ${badge(it)}
            </a>`).join("")}
          </div>
        </div>
        <div>
          ${section("Dernières vidéos", vids.length, `<a href="#/medias/video" class="chip">Tout voir</a>`)}
          ${gallery(vids.slice(0, 4))}
        </div>
      </div>`;
  }

  /* ---------- catalogue bornes ---------- */
  function bvItems(v) { return (v.items || []).map((id) => byId[id]).filter(Boolean); }
  function catItems(c) { return [...new Set(c.variants.flatMap(bvItems))]; }
  function bVideos(it, v) {
    const all = it.media.own.filter((f) => f.kind === "video");
    const pref = v && v.video && v.video[it.id];
    return pref ? all.slice().sort((a, b) => (b.name === pref) - (a.name === pref)) : all;
  }
  function bPrices(it, v) {
    const out = [];
    (v.prices || []).forEach((lab) => {
      const f = it.fields.find((x) => norm(x.label).includes(norm(lab)) && !out.includes(x));
      if (f) out.push(f);
    });
    return out;
  }
  const pending = (s) => /^(en attente|pas encore|pas donn|non indiqu|non disponible|à demander|a demander|à confirmer|devis demand|voir ligne)/i.test(String(s).trim());
  const priceLabel = (l) => l.replace(/^Prix d'1 pièce \(si on achète 1\)$/i, "1 pièce").replace(/^Prix d'1 pièce si on achète 10$/i, "10 pièces (par pièce)").replace(/^Prix (AVEC|SANS) combiné \(par pièce\)$/i, (m, a) => (a.toUpperCase() === "AVEC" ? "Avec combiné" : "Sans combiné"));
  function borneCard(it, v) {
    const vids = bVideos(it, v);
    const cover = it.cover;
    const imgs = it.media.own.filter((f) => f.kind === "image" && f.url !== cover);
    const nPhoto = imgs.length + (cover ? 1 : 0);
    // visionneuse propre à ce produit : photo principale, autres photos, puis vidéos
    const g = "p" + it.id + "-" + currentList.length, start = currentList.length;
    [].concat(cover ? [{ kind: "image", url: cover, title: shortProduct(it.product) }] : [], imgs, vids).forEach((x) => currentList.push(Object.assign({}, x, { title: x.title || x.name, _g: g })));
    const count = [nPhoto ? nPhoto + " photo" + (nPhoto > 1 ? "s" : "") : "", vids.length ? vids.length + " vidéo" + (vids.length > 1 ? "s" : "") : ""].filter(Boolean).join(" · ");
    let media;
    if (cover) media = `<a class="bmedia img" href="javascript:void 0" data-media="${start}"><img loading="lazy" src="${cover}" alt="">${count && nPhoto + vids.length > 1 ? `<span class="tag-kind">${count}</span>` : ""}</a>`;
    else if (vids.length) media = `<a class="bmedia" href="javascript:void 0" data-media="${start}"><video preload="metadata" muted src="${vids[0].url}#t=0.8"></video><div class="play"><span>${I.play}</span></div><span class="tag-kind">${count}</span></a>`;
    else media = `<div class="bmedia img"><div class="ph">${I.box}</div><span class="tag-kind nov">Pas de photo</span></div>`;
    const prices = bPrices(it, v);
    return `<div class="card bcard ${it.ecarte ? "ecarte" : ""}">
      <div class="bmedia-wrap">${media}${badge(it)}${AKEED_CART.mini(cartData(it))}</div>
      <div class="body">
        ${supBlock(it)}
        <h3>${esc(shortProduct(it.product) || it.category)}</h3>
        ${(() => { const r = onePiece(it); return `<div class="bprices"><div class="bp ${r.val ? "" : "pend"}"><span>${r.val ? esc(r.label) : "Prix 1 pièce"}</span><b>${r.val ? fmtN(r.val, r.val % 1 ? 2 : 0) + " USD" : r.raw && !pending(r.raw) ? linkify(String(r.raw).slice(0, 90)) : "Non reçu"}</b></div></div>`; })()}
        <div class="bfoot">
          ${vids.length ? `<span class="chip">${I.video}${vids.length}</span>` : ""}${nPhoto ? `<span class="chip">${I.image}${nPhoto}</span>` : ""}
          <a class="btn sm" href="#/article/${it.id}">Détails ${I.arrow}</a>
        </div>
      </div></div>`;
  }
  function featChips(list, cls = "") { return list && list.length ? `<div class="bfeats ${cls}">${list.map((f) => `<span>${esc(f)}</span>`).join("")}</div>` : ""; }
  function variantBlock(c, v, showTitle) {
    const list = bvItems(v);
    const act = list.filter((it) => !it.ecarte), out = list.filter((it) => it.ecarte);
    return `${showTitle ? section(esc(v.title), act.length + " modèle" + (act.length > 1 ? "s" : "")) : ""}
      ${showTitle && (v.desc || v.features) ? `<div class="vdesc">${v.desc ? esc(v.desc) : ""}${v.features ? featChips(v.features.map((f) => "+ " + f), "plus") : ""}</div>` : ""}
      ${act.length ? `<div class="bcards">${act.map((it) => borneCard(it, v)).join("")}</div>` : `<div class="empty">Aucun modèle actif pour l'instant.</div>`}
      ${out.length ? section("Modèles écartés", out.length) + `<div class="bcards">${out.map((it) => borneCard(it, v)).join("")}</div>` : ""}`;
  }
  function catHead(c, link) {
    const its = catItems(c);
    const nv = its.reduce((n, it) => n + bVideos(it).length, 0);
    return `<div class="bcat-head">
      <div class="bcat-num">${esc(c.num)}</div>
      <div style="min-width:0;flex:1">
        <h2>${link ? `<a href="#/bornes/${c.id}">${esc(c.title)}</a>` : esc(c.title)}</h2>
        <p>${esc(c.desc || "")}</p>
        ${featChips(c.features)}
      </div>
      <div class="bcat-stats"><span><b>${its.filter((i) => !i.ecarte).length}</b> modèles</span><span><b>${nv}</b> vidéos</span></div>
    </div>`;
  }
  /* ---------- statistiques + comparatif (du moins cher au plus cher) ---------- */
  function variantOf(it) {
    for (const c of ALLCATS) for (const v of c.variants) if ((v.items || []).includes(it.id)) return v;
    return { prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"] };
  }
  /* prix pour 1 PIÈCE (jamais le total de la quantité demandée) */
  const NUM = String.raw`(?:\d{1,3}(?:[ ,\u00a0]\d{3})+|\d+)(?:[.,]\d{1,2})?`;
  const toNum = (x) => { let t = String(x).replace(/[\s\u00a0]/g, ""); t = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t) ? t.replace(/,/g, "") : t.replace(",", "."); const n = parseFloat(t); return n > 0 && isFinite(n) ? n : null; };
  function firstUsd(txt) {   // 1er montant en USD du texte (avant ou après le mot USD)
    const t = String(txt), hits = [];
    let m;
    const eq = t.match(new RegExp("=\\s*(" + NUM + ")\\s*(?:USD|US\\$|\\$)", "i"));   // « … = 4 530 USD (1 pièce) » : total réel pour 1 pièce
    if (eq && /1 pi[eè]ce|1 pc/i.test(t)) return toNum(eq[1]);
    const r1 = new RegExp("(" + NUM + ")\\s*(?:USD|US\\$|\\$)", "ig"), r2 = new RegExp("(?:USD|US\\$|\\$)\\s*(" + NUM + ")", "ig");
    while ((m = r1.exec(t))) hits.push([m.index, m[1]]);
    while ((m = r2.exec(t))) hits.push([m.index, m[1]]);
    hits.sort((x, y) => x[0] - y[0]);
    return hits.length ? toNum(hits[0][1]) : null;
  }
  function onePiece(it) {
    const F = (re) => it.fields.find((f) => re.test(f.label) && !/^(en attente|pas encore|pas (de|d'|donn)|non (indiqu|chiffr|disponible)|à demander|a demander|devis demand|quantit)/i.test(String(f.value).trim()));
    const f1 = F(/si on achète 1$|1 pièce \(si on achète 1\)/i);
    if (f1) { const n = firstUsd(f1.value); if (n) return { val: n, label: "1 pièce", raw: f1.value }; }
    const fu = F(/^prix unitaire/i);
    if (fu) {
      const v = String(fu.value);
      let m = v.match(new RegExp("(?:[ée]chantillon)\\s*:?\\s*(?:USD\\s*)?(" + NUM + ")", "i"));
      if (m && toNum(m[1])) return { val: toNum(m[1]), label: "1 pièce (échantillon)", raw: v };
      m = v.match(new RegExp("(?:USD\\s*)?(" + NUM + ")\\s*\\(1 pcs?\\)", "i"));
      if (m && toNum(m[1])) return { val: toNum(m[1]), label: "1 pièce", raw: v };
      const n = firstUsd(v);
      if (n) return { val: n, label: /~\d+\)/.test(v) ? "1 pièce (palier le plus bas)" : "prix / pièce annoncé", raw: v };
    }
    return { val: null, raw: (f1 && f1.value) || (fu && fu.value) || "" };
  }
  const usdOf = (it) => { const r = onePiece(it); return r.val ? r : null; };
  function compareBlock(list, title) {
    const rows = uniq(list).map((it) => ({ it, p: usdOf(it) }));
    rows.sort((a, b) => (a.p && b.p ? a.p.val - b.p.val : a.p ? -1 : b.p ? 1 : 0));
    const act = rows.filter((r) => !r.it.ecarte);
    const priced = act.filter((r) => r.p);
    const cheap = priced[0], dear = priced[priced.length - 1];
    const nSup = new Set(act.map((r) => supInfo(r.it).brand || r.it.supplier)).size;
    const nFiles = act.reduce((n, r) => n + r.it.media.own.length, 0);
    const nDone = act.filter((r) => r.it.status === "termine").length;
    const nm = (r) => esc(supInfo(r.it).brand + " " + shortProduct(r.it.product).split(/[\s(–-]/).slice(0, 2).join(" "));
    const stat = (ic, v, l, g) => `<div class="card stat"><div class="ic ${g ? "g" : ""}">${ic}</div><div><div class="v">${v}</div><div class="l">${l}</div></div></div>`;
    let rank = 0;
    const row = (r) => {
      const it = r.it, g = (it.fields.find((f) => /garantie/i.test(f.label)) || {}).value || "";
      const own = it.media.own, nv = (k) => own.filter((x) => x.kind === k).length;
      const first = onePiece(it).raw ? String(onePiece(it).raw) : "";
      return `<tr data-href="#/article/${it.id}" class="${it.ecarte ? "ecarte" : ""}" style="cursor:pointer">
        <td class="c"><b>${r.p && !it.ecarte ? "#" + ++rank : "—"}</b></td>
        <td><div class="tcell">${it.cover ? `<img loading="lazy" src="${it.cover}" alt="">` : `<div class="ph">${I.box}</div>`}<div><div>${refTag(it)}${ecTag(it)}${tnTag(it)}<b>${esc(supInfo(it).brand || it.supplier)}</b></div><div class="sm">${esc(shortProduct(it.product))}</div>${ecWhy(it)}</div></div></td>
        <td class="r">${r.p ? `<b class="big">${fmtN(r.p.val)}</b> <span class="sm">USD · ${esc(r.p.label)}</span>` : first && !pending(first) ? `<span class="sm">${esc(first.slice(0, 60))}</span>` : `<span class="sm warn">Prix non reçu</span>`}</td>
        <td><div class="clip2">${esc(g && !pending(g) ? g : "—")}</div></td>
        <td><div class="dchips">${dchip(nv("image") || it.cover, "Photo")}${dchip(nv("video"), "Vidéo")}${dchip(nv("pdf"), "Fiche")}</div></td>
        <td style="white-space:nowrap">${badge(it)}${AKEED_CART.mini(cartData(it))}</td></tr>`;
    };
    return `<div class="stats">
        ${stat(I.users, nSup, "Fournisseurs consultés")}
        ${stat(I.list, priced.length + " / " + act.length, "Prix reçus (USD)", 1)}
        ${cheap ? stat(I.flag, fmtN(cheap.p.val) + " USD", "Moins cher : " + nm(cheap)) : ""}
        ${dear && dear !== cheap ? stat(I.flag, fmtN(dear.p.val) + " USD", "Plus cher : " + nm(dear), 1) : ""}
        ${stat(I.pdf, nFiles, "Fichiers reçus")}
        ${stat(I.box, nDone + " / " + act.length, "Discussions terminées", 1)}
      </div>
      ${section(title || "Comparatif des prix", priced.length + " prix")}
      <div class="card tbl-wrap"><table class="tbl ttbl"><thead><tr><th>Rang</th><th>Produit</th><th class="r">Prix 1 pièce (USD)</th><th>Garantie</th><th>Documents</th><th>Statut</th></tr></thead><tbody>${rows.map(row).join("")}</tbody></table></div>
      <div class="tnote">Classement du moins cher au plus cher, en USD, sur le prix pour 1 PIÈCE (échantillon ou palier le plus bas quand le fournisseur ne donne pas de prix à 1 pièce ; jamais le total de la commande). Conditions EXW / FOB différentes. « Prix non reçu » = pas de prix en USD (le texte du fournisseur est affiché s'il existe). Aucune commande n'est passée : ces chiffres servent uniquement à comparer.</div>`;
  }
  function bindRows() { view.querySelectorAll("tr[data-href]").forEach((tr) => (tr.onclick = () => (location.hash = tr.dataset.href))); }
  function vBornes(cid, vid) {
    currentList = [];
    if (!cid) {
      setActive("bornes");
      crumbs([["Catalogue bornes"]]);
      view.innerHTML = `
        ${tpeBanner()}
        <section class="hero">
          <img class="hero-icon" src="assets/img/icon-akeed.png" alt="">
          <h1>Catalogue bornes Akeed</h1>
          <p>Les ${BCATS.length} familles (bornes, caisses automatiques, cash deposit, accessoires et périphériques) : modèle, vidéo et prix de chaque fournisseur.</p>
          <div class="actions">${TCATS.map((c) => `<a class="btn primary" href="#/bornes/${c.id}">${I.tpe} ${esc(c.title)}</a>`).join("")}${D.tpe ? `<a class="btn primary" href="#/tpe">${I.tpe} TPE non bancaires</a>` : ""}${BCATS.map((c) => `<a class="btn" href="#/bornes/${c.id}"><span class="bnum">${esc(c.num)}</span> ${esc(c.title)}</a>`).join("")}</div>
        </section>
        <div class="btiles">${BCATS.map((c) => {
          const its = catItems(c).filter((i) => !i.ecarte);
          const pics = its.filter((i) => i.cover).slice(0, 4);
          return `<a class="card btile" href="#/bornes/${c.id}">
            <div class="bt-top"><span class="bcat-num">${esc(c.num)}</span><h3>${esc(c.title)}</h3></div>
            <div class="bt-pics">${pics.length ? pics.map((i) => `<img loading="lazy" src="${i.cover}" alt="">`).join("") : `<div class="ph">${I.box}</div>`}</div>
            ${c.variants.length > 1 ? `<div class="bt-vars">${c.variants.map((v) => `<span>${esc(v.title)} · ${bvItems(v).filter((i) => !i.ecarte).length}</span>`).join("")}</div>` : ""}
            <div class="bt-foot"><span>${its.length} modèle${its.length > 1 ? "s" : ""}</span><span class="go">Voir ${I.arrow}</span></div>
          </a>`;
        }).join("")}</div>
        ${BCATS.map((c) => `<div class="bcat">${catHead(c, true)}${c.variants.map((v) => variantBlock(c, v, true)).join("")}</div>`).join("")}`;
      return;
    }
    const c = ALLCATS.find((x) => x.id === cid);
    if (!c) return vNotFound();
    const v = vid && c.variants.find((x) => x.id === vid);
    setActive(v ? `bv-${c.id}-${v.id}` : "borne-" + c.id, "b-" + c.id);
    crumbs([["Catalogue bornes", "#/"], [c.title, v ? "#/bornes/" + c.id : null]].concat(v ? [[v.title]] : []));
    const tabs = c.variants.length > 1 ? `<div class="toolbar"><a class="filter ${!v ? "on" : ""}" href="#/bornes/${c.id}" style="text-decoration:none">Tous les modèles</a>${c.variants.map((x) => `<a class="filter ${v === x ? "on" : ""}" href="#/bornes/${c.id}/${x.id}" style="text-decoration:none">${esc(x.title)} <span class="n">${bvItems(x).filter((i) => !i.ecarte).length}</span></a>`).join("")}</div>` : "";
    view.innerHTML = `<div class="bcat">${catHead(c)}</div>${compareBlock(v ? bvItems(v) : catItems(c))}${tabs}
      ${(v ? [v] : c.variants).map((x) => variantBlock(c, x, c.variants.length > 1)).join("")}`;
    bindRows();
  }

  /* ---------- catégories du menu (Bornes / TPE) ---------- */
  const catById = (id) => ALLCATS.find((c) => c.id === id);
  const varItems = (cid, vid) => { const c = catById(cid), v = c && c.variants.find((x) => x.id === vid); return v ? bvItems(v) : []; };
  const uniq = (l) => [...new Set(l)];
  /* classement des bornes (identifiant = feuille + ligne Excel, voir bornes.js) */
  const B_INFO = ["f3-r34", "f3-r33", "f3-r32"];   // Topwise SK210 / SK315 / SK321 (kiosks Android sans cash)
  const B_DEPOT = ["f1-r15"];                      // Diversity DK-BD006 (dépôt/retrait)
  const B_LIASSE = ["f1-r5"];                      // SNBC BATM-N2200 (dépôt en liasse, comptage, faux billets)
  const byIds = (ids) => ids.map((id) => byId[id]).filter(Boolean);
  const bPaiement = () => uniq([].concat(...["multifonction", "mini", "caisse"].map((c) => catItems(catById(c) || { variants: [] })))).filter((it) => ![].concat(B_INFO, B_DEPOT, B_LIASSE).includes(it.id));
  /* SoftPOS : seulement les fournisseurs dont on a un document SoftPOS dans le dossier (Nexgo : TAP Solution ; Topwise : accord MPoC) */
  const softposItems = () => items.filter((it) => {
    const f = it.fields.find((x) => /solution softpos/i.test(x.label));
    return !!f && /^oui/i.test(String(f.value).trim()) && /nexgo|topwise/i.test(it.supplier || "") && !/^imprimante|^borne/i.test(it.category || "");
  });
  const FGROUPS = [
    { id: "bornes", label: "Bornes", title: "Bornes", filters: [
      { id: "tous", title: "Tous", items: () => uniq([].concat(bPaiement(), byIds(B_INFO), byIds(B_DEPOT), byIds(B_LIASSE))) },
      { id: "paiement", title: "Borne de paiement", desc: "Bornes multifonction, mini bornes et caisses automatiques (billets, pièces, carte, QR).", items: bPaiement },
      { id: "info", title: "Borne d'information", desc: "Kiosques tactiles Android sans module cash (écran tactile, imprimante, scanner) : information, commande, libre-service.", items: () => byIds(B_INFO) },
      { id: "depot", title: "Borne dépôt cash", desc: "Machine de dépôt / retrait d'espèces (billets à l'unité).", items: () => byIds(B_DEPOT) },
      { id: "liasse", title: "Borne dépôt cash en liasse", desc: "Dépôt de billets en liasse : comptage mixte, détection des faux billets, coffre sécurisé.", items: () => byIds(B_LIASSE) },
    ] },
    { id: "tpe", label: "TPE (terminaux de paiement)", title: "TPE", filters: [
      { id: "tous", title: "Tous", items: () => uniq([].concat(varItems("tpe-bancaire", "bancaire"), varItems("peripheriques", "unattended"))) },
      { id: "bancaire", title: "TPE bancaire", desc: "Terminaux Android bancaires (EMV L1 & L2) : 1000 pièces demandées.", items: () => varItems("tpe-bancaire", "bancaire"), cid: "tpe-bancaire" },
      { id: "nonbancaire", title: "TPE non bancaire", href: "#/tpe", count: () => (D.tpe ? D.tpe.suppliers.length : 0), items: () => [] },
      { id: "softpos", title: "Solution Soft POS", desc: "Solutions SoftPOS / Tap to Pay dont nous avons reçu un document du fournisseur (Nexgo, Topwise).", items: softposItems },
      { id: "unattended", title: "TPE unattended", desc: "Lecteurs de carte bancaire / NFC à intégrer dans une borne (sans opérateur).", items: () => varItems("peripheriques", "unattended") },
    ] },
  ];
  const fItems = (g, f) => f.items();
  function vCat(gid, fid) {
    const g = FGROUPS.find((x) => x.id === gid);
    if (!g) return vNotFound();
    const f = g.filters.find((x) => x.id === fid) || g.filters[0];
    currentList = [];
    setActive(`cat-${g.id}-${f.id}`);
    crumbs([[g.title, "#/cat/" + g.id + "/tous"]].concat(f.id !== "tous" ? [[f.title]] : []));
    const list = f.items();
    const act = list.filter((it) => !it.ecarte), out = list.filter((it) => it.ecarte);
    const v = { prices: ["Prix pour la quantit", "Prix unitaire", "si on achète 1", "si on achète 10"], novideo: g.id === "tpe" };
    const chips = g.filters.map((x) => `<a class="filter ${x === f ? "on" : ""}" href="${x.href || "#/cat/" + g.id + "/" + x.id}" style="text-decoration:none">${esc(x.title)} <span class="n">${x.count ? x.count() : x.items().length}</span></a>`).join("");
    const extra = g.id === "tpe" && f.id === "tous" && D.tpe ? `<a class="tpe-banner" href="#/tpe" style="margin-top:14px"><b>TPE non bancaires</b> : voir le comparatif (${D.tpe.suppliers.length} fournisseurs) ${I.arrow}</a>` : "";
    view.innerHTML = `<div class="page-head"><div><h1>${esc(g.title)}${f.id !== "tous" ? " · " + esc(f.title) : ""}</h1>${f.desc ? `<p>${esc(f.desc)}</p>` : ""}</div></div>
      <div class="toolbar">${chips}</div>${extra}
      ${list.length ? compareBlock(list) : ""}
      ${act.length ? `<div class="bcards" style="margin-top:16px">${act.map((it) => borneCard(it, v)).join("")}</div>` : `<div class="empty" style="margin-top:16px">Aucun modèle pour l'instant dans cette catégorie.</div>`}
      ${out.length ? section("Modèles écartés", out.length) + `<div class="bcards">${out.map((it) => borneCard(it, v)).join("")}</div>` : ""}`;
    bindRows();
  }
const state = { status: "all", mode: "cards", q: "" };
  try { state.mode = localStorage.getItem("akeed-mode") || "cards"; } catch (e) {}

  function vSheet(sid, gid) {
    const s = sheetsById[sid];
    if (!s) return vNotFound();
    setActive(gid ? "grp-" + gid : "sheet-" + sid, sid);
    crumbs([["Tableau de bord", "#/tableau"], [s.title, gid ? "#/feuille/" + sid : null]].concat(gid ? [[groupTitle(s.groupsById[gid]?.title || "")]] : []));
    const base = s.items.filter((it) => !gid || it.group === gid);
    const counts = { all: base.length };
    base.forEach((it) => (counts[st(it)] = (counts[st(it)] || 0) + 1));
    const filt = base.filter((it) => (state.status === "all" || st(it) === state.status) && (!state.q || norm([it.supplier, it.product, it.category, it.specs, it.contact, refKey(it)].join(" ")).includes(norm(state.q)))).map((it, i) => [it, i]).sort((a, b) => (!!a[0].ecarte - !!b[0].ecarte) || (a[1] - b[1])).map((x) => x[0]); /* les modèles écartés toujours à la fin de chaque section */
    const fbtn = (k, l) => (counts[k] || k === "all" ? `<button class="filter ${state.status === k ? "on" : ""}" data-st="${k}">${l} <span class="n">${counts[k] || 0}</span></button>` : "");
    const groups = s.groups.filter((g) => !gid || g.id === gid);
    let body = "";
    if (state.mode === "cards") {
      groups.forEach((g) => {
        const list = filt.filter((it) => it.group === g.id);
        if (!list.length) return;
        const link = (g.title.match(/https?:\/\/\S+/) || [])[0];
        body += section(esc(groupTitle(g.title)), list.length + " article" + (list.length > 1 ? "s" : ""), link ? `<a class="chip" href="${esc(link)}" target="_blank" rel="noopener">${I.link} Site</a>` : "");
        body += `<div class="cards">${list.map(articleCard).join("")}</div>`;
      });
    } else {
      body = `<div class="card tbl-wrap" style="margin-top:16px"><table class="tbl"><thead><tr><th></th><th>Statut</th><th>Fournisseur</th><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Prochaine étape</th></tr></thead><tbody>`;
      groups.forEach((g) => {
        const list = filt.filter((it) => it.group === g.id);
        if (!list.length) return;
        body += `<tr class="grp"><td colspan="7">${esc(groupTitle(g.title))}</td></tr>`;
        body += list.map((it) => `<tr data-go="${it.id}"><td>${it.cover ? `<img loading="lazy" src="${it.cover}" alt="">` : ""}${AKEED_CART.mini(cartData(it))}</td><td>${badge(it)}</td><td><div class="clip" style="${it.ecarte ? "text-decoration:line-through;color:var(--bad)" : ""}">${esc(it.supplier)}</div></td><td><div class="clip"><b>${esc(shortProduct(it.product))}</b></div></td><td><div class="clip">${esc(it.category)}</div></td><td><div class="clip">${esc(it.firstPrice.value || "")}</div></td><td><div class="clip">${esc(it.next)}</div></td></tr>`).join("");
      });
      body += `</tbody></table></div>`;
    }
    view.innerHTML = `
      <div class="page-head"><div><h1>${esc(gid ? groupTitle(s.groupsById[gid].title) : s.title)}</h1><p>Feuille « ${esc(s.title)} » — ${base.length} articles ${gid ? "" : "· " + s.groups.length + " sections"}</p></div></div>
      <div class="toolbar">
        ${fbtn("all", "Tous")}${fbtn("partiel", "Infos partielles")}${fbtn("attente", "En attente")}${fbtn("termine", "Terminé")}${fbtn("ecarte", "Écarté")}
        <div class="seg"><button data-mode="cards" class="${state.mode === "cards" ? "on" : ""}" title="Cartes">${I.grid}</button><button data-mode="table" class="${state.mode === "table" ? "on" : ""}" title="Tableau">${I.list}</button></div>
      </div>
      ${filt.length ? body : `<div class="empty">Aucun article pour ce filtre.</div>`}
      ${s.legend.length ? `<div class="card" style="padding:14px 18px;margin-top:26px;font-size:12.5px;color:var(--muted)"><b style="color:var(--ink)">Légende du tableau :</b><br>${s.legend.map(esc).join("<br>")}</div>` : ""}`;
    view.querySelectorAll("[data-st]").forEach((b) => (b.onclick = () => { state.status = b.dataset.st; vSheet(sid, gid); }));
    view.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => { state.mode = b.dataset.mode; try { localStorage.setItem("akeed-mode", state.mode); } catch (e) {} vSheet(sid, gid); }));
    view.querySelectorAll("[data-go]").forEach((tr) => (tr.onclick = () => (location.hash = "#/article/" + tr.dataset.go)));
  }

  function parseSpecs(s) {
    if (!s) return "";
    const parts = s.split(/\s*\|\|\s*/).flatMap((p) => p.split(/\s+;\s+/));
    const kv = parts.map((p) => { const m = p.match(/^([A-Za-zÀ-ÿ_ \/]{2,28}?)\s*:\s+(.+)$/s); return m ? [m[1].replace(/_/g, " ").trim(), m[2]] : [null, p]; });
    if (kv.filter((x) => x[0]).length >= 2) return `<div class="specs">${kv.map(([k, v]) => `<div class="row"><div class="k">${esc(k || "•")}</div><div>${linkify(v)}</div></div>`).join("")}</div>`;
    if (parts.length > 1) return `<div class="specs"><ul>${parts.map((p) => `<li>${linkify(p)}</li>`).join("")}</ul></div>`;
    return `<div class="specs"><ul><li>${linkify(s)}</li></ul></div>`;
  }
  function timeline(s) {
    if (!s) return "";
    const re = /(?=(?:^|\s)\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b(?:\s+\d{1,2}:\d{2}(?:\s*[–-]\s*\d{1,2}:\d{2})?)?[^:.]{0,40}:\s)/g;
    const chunks = s.split(re).map((x) => x.trim()).filter(Boolean);
    return `<div class="card timeline">${chunks.map((c) => {
      const m = c.match(/^(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b(?:\s+\d{1,2}:\d{2}(?:\s*[–-]\s*\d{1,2}:\d{2})?)?[^:.]{0,40}):\s([\s\S]*)$/);
      const when = m ? m[1] : "";
      const what = m ? m[2] : c;
      const cls = /⚠|écarté|pas de réponse|NE |PAS /.test(what) ? "warn" : /REÇU|reçu|OK/.test(what) ? "good" : "";
      return `<div class="tl ${cls}">${when ? `<div class="when">${esc(when)}</div>` : ""}<div class="what">${linkify(what)}</div></div>`;
    }).join("")}</div>`;
  }

  function vArticle(id) {
    const it = byId[id];
    if (!it) return vNotFound();
    const s = sheetsById[it.sheet];
    setActive("sheet-" + s.id, s.id);
    crumbs([["Tableau de bord", "#/tableau"], [s.title, "#/feuille/" + s.id], [shortProduct(it.product) || it.supplier]]);
    currentList = [];
    const f = it.folder && folders[it.folder];
    const prices = it.fields.filter((x) => /prix/i.test(x.label));
    const others = it.fields.filter((x) => !/prix/i.test(x.label));
    const siblings = s.items.filter((x) => x.supplier === it.supplier && x.id !== it.id);
    const idx = s.items.indexOf(it);
    const prev = s.items[idx - 1], next = s.items[idx + 1];
    const isVis = (x) => x.kind === "video" || x.kind === "image";
    const visual = it.media.own.filter(isVis).sort((a, b) => (a.kind === "video") - (b.kind === "video")); // photos d'abord, puis vidéos
    const docsOwn = it.media.own.filter((x) => !isVis(x));
    const photoIdx = it.cover ? 0 : -1;
    if (it.cover) currentList.push({ kind: "image", url: it.cover, title: shortProduct(it.product) });
    view.innerHTML = `
      <div class="detail-top">
        <div class="card detail-photo" ${photoIdx === 0 ? 'data-media="0"' : ""}>${it.cover ? `<img src="${it.cover}" alt="">` : `<div class="ph">${I.box}</div>`}</div>
        <div class="card detail-info">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${badge(it)}<span class="chip">${esc(s.title)} · ligne ${it.row}</span><span class="chip">${esc(groupTitle(s.groupsById[it.group].title))}</span></div>
          <div class="${it.ecarte ? "strike" : ""}">${supBlock(it)}</div>
          <h1>${esc(shortProduct(it.product) || it.category)}</h1>
          <div class="cat">${esc(it.category)}</div>
          ${it.contact ? `<div class="contact">${I.user}<div>${linkify(it.contact)}</div></div>` : ""}
          ${it.next ? `<div class="next-box">${I.flag}<div><b>Prochaine étape</b>${esc(it.next)}</div></div>` : ""}
          <div class="btns">
            ${AKEED_CART.ctl(cartData(it))}
            ${it.link ? `<a class="btn primary" href="${esc(it.link)}" target="_blank" rel="noopener">${I.link} ${esc(it.linkText || "Voir le produit")}</a>` : ""}
            ${f ? `<a class="btn" href="#/fournisseur/${f.id}">${I.folder} Dossier fournisseur (${f.files.length})</a>` : ""}
            ${f && LOCAL ? `<a class="btn" href="data/Fournisseurs_Bornes_Multifonction/${encodeURIComponent(f.folder)}/" target="_blank">${I.folder} Ouvrir le dossier</a>` : ""}
          </div>
        </div>
      </div>
      ${visual.length ? section(it.media.all ? "Photos &amp; vidéos du fournisseur" : "Photos &amp; vidéos du produit", visual.length) + gallery(visual) : ""}
      ${prices.length ? section("Prix", prices.length) + `<div class="kv">${prices.map((x) => `<div class="card item price"><div class="k">${esc(x.label)}</div><div class="v">${linkify(x.value)}</div></div>`).join("")}</div>` : ""}
      ${others.length ? section("Garantie &amp; informations", others.length) + `<div class="kv">${others.map((x) => `<div class="card item"><div class="k">${esc(x.label)}</div><div class="v">${linkify(x.value)}</div></div>`).join("")}</div>` : ""}
      ${it.specs ? section("Caractéristiques techniques") + `<div class="card">${parseSpecs(it.specs)}</div>` : ""}
      ${it.docs ? section("Documents reçus") + `<div class="card" style="padding:14px 18px">${linkify(it.docs)}</div>` : ""}
      ${docsOwn.length ? section(it.media.all ? "Documents &amp; messages du fournisseur" : "Documents &amp; messages de l'article", docsOwn.length) + gallery(docsOwn) : ""}
      ${it.media.other.length ? `<details class="more"><summary>Autres fichiers du fournisseur (${it.media.other.length})</summary>${gallery(it.media.other)}</details>` : ""}
      ${it.remarks ? section("Historique des échanges") + timeline(it.remarks) : ""}
      ${siblings.length ? section("Autres articles du même fournisseur", siblings.length) + `<div class="cards">${siblings.map(articleCard).join("")}</div>` : ""}
      <div style="display:flex;justify-content:space-between;gap:10px;margin-top:28px;flex-wrap:wrap">
        ${prev ? `<a class="btn" href="#/article/${prev.id}">‹ ${esc(shortProduct(prev.product).slice(0, 40))}</a>` : "<span></span>"}
        ${next ? `<a class="btn" href="#/article/${next.id}">${esc(shortProduct(next.product).slice(0, 40))} ›</a>` : ""}
      </div>`;
  }

  function vFolders() {
    setActive("folders");
    crumbs([["Tableau de bord", "#/tableau"], ["Fournisseurs"]]);
    view.innerHTML = `<div class="page-head"><div><h1>Dossiers fournisseurs</h1><p>${D.folders.length} dossiers — photos, vidéos, fiches PDF et messages reçus / envoyés.</p></div></div>
      <div class="sup-grid">${D.folders.map(folderCard).join("")}</div>`;
  }
  function folderCard(f) {
    const n = (k) => f.files.filter((x) => x.kind === k).length;
    const imgs = f.files.filter((x) => x.kind === "image").slice(0, 3);
    const st0 = f.items[0];
    return `<a class="card scard" href="#/fournisseur/${f.id}">
      <div class="top"><div class="av">${esc(initials(f.name))}</div><div style="min-width:0"><h3>${esc(f.name)}</h3><div class="c">${esc(f.contact)}</div></div></div>
      <div class="strip">${imgs.length ? imgs.map((x) => `<img loading="lazy" src="${x.url}" alt="">`).join("") : `<div class="ph" style="height:64px">${n("video") ? I.video : I.pdf}</div>`}</div>
      <div class="counts">
        ${n("image") ? `<span class="chip">${I.image}${n("image")}</span>` : ""}${n("video") ? `<span class="chip">${I.video}${n("video")}</span>` : ""}${n("pdf") ? `<span class="chip">${I.pdf}${n("pdf")}</span>` : ""}${n("texte") ? `<span class="chip">${I.text}${n("texte")}</span>` : ""}
        ${f.items.length ? `<span class="chip">${I.box}${f.items.length} article${f.items.length > 1 ? "s" : ""}</span>` : ""}
        ${st0 ? badge(st0) : ""}
      </div></a>`;
  }
  function vFolder(id) {
    const f = folders[id];
    if (!f) return vNotFound();
    setActive("folders");
    crumbs([["Tableau de bord", "#/tableau"], ["Fournisseurs", "#/fournisseurs"], [f.name]]);
    currentList = [];
    const kinds = [["video", "Vidéos"], ["image", "Photos"], ["pdf", "Documents PDF"], ["texte", "Messages"], ["archive", "Archives"], ["fichier", "Autres"]];
    const it0 = f.items[0];
    view.innerHTML = `
      <div class="page-head"><div><h1>${esc(f.name)}</h1><p>${esc(f.contact)}</p></div>
        ${LOCAL ? `<a class="btn" href="data/Fournisseurs_Bornes_Multifonction/${encodeURIComponent(f.folder)}/" target="_blank">${I.folder} Ouvrir le dossier</a>` : ""}</div>
      ${it0 && it0.contact ? `<div class="card" style="padding:14px 18px"><div class="contact">${I.user}<div>${linkify(it0.contact)}</div></div></div>` : ""}
      ${f.items.length ? section("Articles dans le tableau", f.items.length) + `<div class="cards">${f.items.map(articleCard).join("")}</div>` : ""}
      ${kinds.map(([k, l]) => { const list = f.files.filter((x) => x.kind === k); return list.length ? section(l, list.length) + gallery(list) : ""; }).join("")}`;
  }

  function vMedias(kind) {
    setActive("medias");
    crumbs([["Tableau de bord", "#/tableau"], ["Médiathèque"]]);
    currentList = [];
    const kinds = [["all", "Tout"], ["video", "Vidéos"], ["image", "Photos"], ["pdf", "PDF"], ["texte", "Messages"], ["archive", "Archives"]];
    kind = kind || "all";
    const list = allFiles.filter((f) => kind === "all" || f.kind === kind);
    let body = "";
    D.folders.forEach((fo) => {
      const l = list.filter((x) => x.folder === fo);
      if (l.length) body += section(`<a href="#/fournisseur/${fo.id}" style="color:inherit">${esc(fo.name)}</a>`, l.length) + gallery(l);
    });
    view.innerHTML = `<div class="page-head"><div><h1>Médiathèque</h1><p>Tous les fichiers reçus des fournisseurs, regroupés par dossier.</p></div></div>
      <div class="toolbar">${kinds.map(([k, l]) => { const c = k === "all" ? allFiles.length : allFiles.filter((f) => f.kind === k).length; return c ? `<a class="filter ${kind === k ? "on" : ""}" href="#/medias/${k}" style="text-decoration:none">${l} <span class="n">${c}</span></a>` : ""; }).join("")}</div>
      ${body || `<div class="empty">Aucun fichier.</div>`}`;
  }

  function vSearch(q) {
    setActive("");
    crumbs([["Tableau de bord", "#/tableau"], [`Recherche « ${q} »`]]);
    currentList = [];
    const nq = norm(q);
    const res = items.filter((it) => norm([refKey(it), it.supplier, it.product, it.category, it.specs, it.contact, it.remarks, it.next, it.fields.map((f) => f.value).join(" ")].join(" ")).includes(nq));
    const tres = (D.tpe ? D.tpe.suppliers : []).filter((t) => norm([refKey(t), t.supplier, t.brand, t.model, t.contact].join(" ")).includes(nq));
    const files = allFiles.filter((f) => norm(f.name + " " + f.folder.name).includes(nq));
    const fos = D.folders.filter((f) => norm(f.folder).includes(nq));
    view.innerHTML = `<div class="page-head"><div><h1>Résultats pour « ${esc(q)} »</h1><p>${res.length + tres.length} articles · ${fos.length} fournisseurs · ${files.length} fichiers</p></div></div>
      ${tres.length ? section("TPE non bancaires", tres.length) + `<div class="tcards">${tres.map(tpeCard).join("")}</div>` : ""}
      ${res.length ? section("Articles", res.length) + `<div class="cards">${res.map(articleCard).join("")}</div>` : ""}
      ${fos.length ? section("Fournisseurs", fos.length) + `<div class="sup-grid">${fos.map(folderCard).join("")}</div>` : ""}
      ${files.length ? section("Fichiers", files.length) + gallery(files) : ""}
      ${!res.length && !tres.length && !files.length && !fos.length ? `<div class="empty">Aucun résultat.</div>` : ""}`;
  }
  function vNotFound() { view.innerHTML = `<div class="empty">Page introuvable. <a href="#/">Retour à l'accueil</a></div>`; }

  /* ---------- Demande de Khatib : TPE non bancaires ---------- */
  const T = D.tpe;
  const devisBanner = () => `<a class="devis-banner" href="#/devis">${I.devis}<span><b>Créer un devis Paypos</b><small>Quantités 100 / 200 / 300, prix modifiables, export PDF identique au modèle</small></span><em>Ouvrir ${I.arrow}</em></a>`;
  const tpeBanner = () => (T ? `<a class="tpe-banner" href="#/tpe">
      <div class="tb-ic">${I.tpe}</div>
      <div class="tb-txt"><span class="tb-tag">Demande de Khatib</span><b>TPE non bancaires</b><small>${T.suppliers.length} fournisseurs · prix, code SH, packing, batterie, devis et documents — tout au même endroit</small></div>
      <div class="tb-go">Ouvrir ${I.arrow}</div></a>` : "") + devisBanner();
  const fmtN = (v, d = 2) => (v === null || v === undefined || v === "" || isNaN(+v) ? "—" : (+v).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }));
  const fmtI = (v) => (v === null || v === undefined || v === "" || isNaN(+v) ? "—" : (+v).toLocaleString("fr-FR", { maximumFractionDigits: 2 }));
  const askLike = (s) => !s || /^(à demander|a demander|non indiqu|aucun|–|-)/i.test(String(s).trim());
  const tpeStatus = (s) => (/prix manquant|aucun|pas de devis/i.test(s.status) ? "attente" : /re[cç]u/i.test(s.status) ? "termine" : "partiel");
  const tpeDocs = (s) => ({ devis: s.files.devis.length, brochure: s.files.brochure.length, msds: s.files.msds.length, un383: s.files.un383.length });
  const dchip = (ok, label) => `<span class="dchip ${ok ? "ok" : "no"}">${ok ? "✔" : "✖"} ${label}</span>`;
  const tpeFile = (f) => {
    const i = currentList.length;
    if (f.kind === "image" || f.kind === "video") {
      currentList.push({ kind: f.kind, url: f.url, title: f.title });
      return `<a class="tdoc" href="javascript:void 0" data-media="${i}">${f.kind === "image" ? I.image : I.video}<span class="t">${esc(f.title)}</span><small>${fmtSize(f.size)}</small><span class="go">Voir</span></a>`;
    }
    return `<a class="tdoc" href="${f.url}" target="_blank" rel="noopener">${f.kind === "pdf" ? I.pdf : I.sheet}<span class="t">${esc(f.title)}</span><small>${fmtSize(f.size)}</small><span class="go">Ouvrir</span></a>`;
  };
  function tpeCard(s) {
    const st0 = tpeStatus(s);
    const t2 = s.t2 || {};
    let cover = "";
    if (s.cover) { const i = currentList.length; currentList.push({ kind: "image", url: s.cover, title: s.brand + " " + s.model }); cover = `<a class="tcover" href="javascript:void 0" data-media="${i}"><img loading="lazy" src="${s.cover}" alt="${esc(s.model)}"></a>`; }
    else cover = `<div class="tcover"><div class="ph">${I.box}</div></div>`;
    const fact = (k, v, cls = "") => (v && !/^[–-]$/.test(String(v).trim()) ? `<div class="tf ${cls}"><div class="k">${k}</div><div class="v">${linkify(v)}</div></div>` : "");
    const cats = T.cats.filter(([id]) => (s.files[id] || []).length && id !== "photo");
    const photos = (s.files.photo || []).filter((f) => f.url !== s.cover);
    const docsHtml = cats.length
      ? cats.map(([id, label]) => `<div class="tgroup"><h4>${label}</h4><div class="tdocs">${s.files[id].map(tpeFile).join("")}</div></div>`).join("")
      : `<div class="tnone">Aucun document reçu pour ce modèle pour l'instant.</div>`;
    const missing = [];
    if (!s.files.msds.length) missing.push("MSDS");
    if (!s.files.un383.length) missing.push("UN38.3");
    return `<article class="card tcard" id="${s.id}">
      <div class="thead">
        ${cover}
        <div class="tmain">
          <div class="trow">${s.rank ? `<span class="rank">#${s.rank}</span>` : ""}<span class="badge s-${st0}">${esc(s.status || "—")}</span></div>
          <h3>${refTag(s)}${tnTag(s)}${esc(s.brand)}</h3>
          <div class="tmodel">${esc(s.model)}</div>
          <div class="tcartrow">${AKEED_CART.ctl({ id: "tpe-" + s.id, name: s.model, lines: [] })}</div>
          <div class="tprice">${s.price != null ? `<b>${fmtN(s.price)} USD</b><span> / pièce · ${esc(s.incoterm)}</span>` : `<b class="none">Prix non reçu</b>`}</div>
          ${s.total != null ? `<div class="ttotal">Total ${fmtI(s.qty)} pièces : <b>${fmtN(s.total, 0)} USD</b></div>` : ""}
          <div class="dchips">${dchip(s.files.devis.length, "Devis")}${dchip(s.files.brochure.length, "Brochure")}${dchip(s.files.msds.length, "MSDS")}${dchip(s.files.un383.length, "UN38.3")}${dchip(/^\d{6}/.test(String(s.hs || "").trim()), "Code SH")}</div>
        </div>
      </div>
      <div class="tbody">
        <div class="tcol">
          <h4>Offre &amp; garantie</h4>
          <div class="tfacts">
            ${fact("Document", [s.doctype, s.docdate].filter(Boolean).join(" · "))}
            ${fact("Garantie", s.warranty)}
            ${fact("SAV en Tunisie", s.sav)}
            ${fact("SoftPOS", s.softpos)}
            ${fact("Certificats", s.certs)}
            ${fact("Délai · paiement · transport", s.delay)}
          </div>
        </div>
        <div class="tcol">
          <h4>Douane, packing &amp; batterie</h4>
          <div class="tfacts">
            ${fact("Code SH (douane)", s.hs, "strong")}
            ${fact("Packing (500 pièces)", s.packing, "strong")}
            ${fact("Batterie", s.battery, "strong")}
            ${fact("Offre transport aérien → Tunis", t2.air)}
          </div>
        </div>
      </div>
      <div class="tdocsbox">
        <h4>${I.pdf} Documents &amp; fichiers reçus ${missing.length ? `<span class="tmiss">manque : ${missing.join(", ")}</span>` : ""}</h4>
        ${docsHtml}
        ${photos.length ? `<div class="tgroup"><h4>Autres photos</h4><div class="tdocs">${photos.map(tpeFile).join("")}</div></div>` : ""}
        ${s.files.video.length ? "" : `<div class="tnone small">Vidéo : aucune vidéo reçue pour ce modèle.</div>`}
      </div>
      ${s.contact ? `<div class="tcontact">${I.user}<div>${linkify(s.contact)}</div></div>` : ""}
      ${s.remarks ? `<details class="more"><summary>Historique des échanges avec le fournisseur</summary>${timeline(s.remarks.replace(/\s\|\s/g, " "))}</details>` : ""}
      ${s.folder ? `<a class="btn sm" href="#/fournisseur/${s.folder}">${I.folder} Dossier complet du fournisseur ${I.arrow}</a>` : ""}
    </article>`;
  }
  function vTpe(jump) {
    setActive("tpe");
    crumbs([["Catalogue bornes", "#/"], ["Demande de Khatib · TPE non bancaires"]]);
    currentList = [];
    if (!T) { view.innerHTML = `<div class="empty">Les données TPE non bancaires ne sont pas encore dans le site. Lancez « Mettre a jour le site.bat ».</div>`; return; }
    const S = T.suppliers;
    const priced = S.filter((s) => s.price != null);
    const cheap = priced[0], dear = priced[priced.length - 1];
    const nFiles = S.reduce((n, s) => n + Object.values(s.files).reduce((a, l) => a + l.length, 0), 0);
    const nBat = S.filter((s) => s.files.msds.length).length;
    const stat = (ic, v, l, g) => `<div class="card stat"><div class="ic ${g ? "g" : ""}">${ic}</div><div><div class="v">${v}</div><div class="l">${l}</div></div></div>`;
    const bat = (s) => (s.t2 && s.t2.bat) || s.battery || "";
    const rowPrice = (s) => `<tr data-go="${s.id}">
        <td class="c"><b>${s.rank ? "#" + s.rank : "—"}</b></td>
        <td><div class="tcell">${s.cover ? `<img loading="lazy" src="${s.cover}" alt="">` : `<div class="ph">${I.box}</div>`}<div><div>${refTag(s)}${tnTag(s)}<b>${esc(s.brand)}</b></div><div class="sm">${esc(s.model)}</div></div></div></td>
        <td class="r">${s.price != null ? `<b class="big">${fmtN(s.price)}</b> <span class="sm">USD · ${esc(s.incoterm)}</span>` : `<span class="sm warn">Prix non reçu</span>`}</td>
        <td class="r">${s.total != null ? `<b>${fmtN(s.total, 0)}</b> <span class="sm">USD</span>` : "—"}</td>
        <td><div class="clip2">${esc(s.warranty || "—")}</div></td>
        <td><div class="dchips">${dchip(s.files.devis.length, "Devis")}${dchip(s.files.brochure.length, "Brochure")}</div></td>
        <td><span class="badge s-${tpeStatus(s)}">${esc(s.status || "—")}</span></td></tr>`;
    const rowShip = (s) => {
      const t = s.t2 || {};
      const has = (x) => x !== undefined && x !== null && x !== "";
      const hsRaw = String(t.hs || s.hs || "");
      const hs = hsRaw.split(" (")[0].trim();
      const hsHtml = hs ? esc(hs) + (/indicatif/i.test(hsRaw) ? '<div class="sm">indicatif, à confirmer</div>' : "") : "—";
      const pack = has(t.pcs) ? `<b>${fmtI(t.pcs)}</b> pièces<div class="sm">${esc(t.size || "")} cm · ${fmtN(t.gw, 2)} kg</div>` : '<span class="sm">À demander</span>';
      return `<tr data-go="${s.id}">
        <td>${refTag(s)}${tnTag(s)}<b>${esc(s.brand)}</b><div class="sm">${esc(s.model.split("(")[0].trim())}</div></td>
        <td class="mono">${hsHtml}</td>
        <td>${pack}</td>
        <td class="r">${has(t.nb) ? fmtI(t.nb) : "—"}</td>
        <td class="r">${has(t.kg) ? "<b>" + fmtI(t.kg) + "</b> kg" : "—"}</td>
        <td class="r">${has(t.vol) ? "<b>" + fmtN(t.vol, 2) + "</b> m³" : "—"}</td>
        <td><div class="clip2">${esc(bat(s) || "À demander")}</div></td>
        <td><div class="clip2">${esc(t.air || "—")}</div></td></tr>`;
    };
    view.innerHTML = `
      <section class="hero tpe-hero">
        <img class="hero-icon" src="assets/img/icon-akeed.png" alt="">
        <span class="tb-tag">Demande de Khatib</span>
        <h1>TPE non bancaires — 500 pièces</h1>
        <p>Terminaux de paiement Android <b>non bancaires</b> : pour chaque fournisseur, le prix, le code douane (SH), le packing, la batterie (MSDS / UN38.3), la garantie et tous les documents. Cliquez sur une ligne pour aller à la fiche complète.</p>
        <div class="actions">
          <a class="btn" href="${T.excel}" download>${I.dl} Télécharger le tableau Excel</a>
          <a class="btn" href="#/tpe/tpe-prix">${I.list} 1 · Prix</a>
          <a class="btn" href="#/tpe/tpe-transport">${I.box} 2 · Douane &amp; batterie</a>
          <a class="btn" href="#/tpe/tpe-fiches">${I.users} 3 · Fiches fournisseurs</a>
          <a class="btn" href="#/devis">${I.devis} Créer un devis Paypos</a>
        </div>
      </section>
      <div class="stats">
        ${stat(I.users, S.length, "Fournisseurs consultés")}
        ${stat(I.list, priced.length, "Prix reçus", 1)}
        ${cheap ? stat(I.flag, fmtN(cheap.price) + " USD", "Moins cher : " + esc(cheap.brand + " " + cheap.model.split("(")[0].trim())) : ""}
        ${dear ? stat(I.flag, fmtN(dear.price) + " USD", "Plus cher : " + esc(dear.brand + " " + dear.model.split("(")[0].trim()), 1) : ""}
        ${stat(I.pdf, nFiles, "Fichiers reçus")}
        ${stat(I.box, nBat + " / " + S.length, "MSDS batterie reçus", 1)}
      </div>
      <div class="tnote">Prix en USD, par pièce, pour 500 TPE non bancaires. Les conditions de livraison (EXW / FOB) sont différentes : le transport n'est pas inclus, sauf mention. Aucune commande n'est passée : ces documents servent uniquement à comparer.</div>

      <div id="tpe-prix"></div>${section("1 · Comparatif des prix", priced.length + " prix")}
      <div class="card tbl-wrap"><table class="tbl ttbl"><thead><tr><th>Rang</th><th>TPE</th><th class="r">Prix / pièce</th><th class="r">Total 500</th><th>Garantie</th><th>Documents</th><th>Statut</th></tr></thead><tbody>${S.map(rowPrice).join("")}</tbody></table></div>

      <div id="tpe-transport"></div>${section("2 · Douane, packing &amp; batterie", S.length + " fournisseurs")}
      <div class="card tbl-wrap"><table class="tbl ttbl"><thead><tr><th>TPE</th><th>Code SH (douane)</th><th>Un carton</th><th class="r">Cartons</th><th class="r">Poids total</th><th class="r">Volume</th><th>Batterie</th><th>Offre fret aérien → Tunis</th></tr></thead><tbody>${S.map(rowShip).join("")}</tbody></table></div>
      <div class="tnote">Poids et volume calculés pour 500 pièces. « À demander » = information pas encore reçue du fournisseur.</div>

      <div id="tpe-fiches"></div>${section("3 · Fiche complète de chaque fournisseur", S.length)}
      <div class="tchips">${S.map((s) => `<a class="filter" href="#/tpe/${s.id}">${esc(s.brand)} <span class="n">${esc(s.model.split("(")[0].trim())}</span></a>`).join("")}</div>
      <div class="tcards">${S.map(tpeCard).join("")}</div>`;
    view.querySelectorAll("[data-go]").forEach((tr) => (tr.onclick = () => { const el = document.getElementById(tr.dataset.go); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }));
    if (jump) setTimeout(() => { const el = document.getElementById(jump); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
  }

  function vDevis() {
    setActive("devis");
    crumbs([["Catalogue bornes", "#/"], ["Créer un devis Paypos"]]);
    currentList = [];
    if (!window.AKEED_DEVIS) { view.innerHTML = `<div class="empty">Module devis introuvable (assets/js/devis.js).</div>`; return; }
    window.AKEED_DEVIS.render(view, D.devisAssets, { dl: I.dl });
  }

  /* ---------- router ---------- */
  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const p = h.split("/");
    $("#sidebar").classList.remove("open"); $("#scrim").classList.remove("open");
    if (p[0] === "feuille") { if (route.last !== p[1]) state.status = "all"; route.last = p[1]; vSheet(p[1], p[2]); }
    else if (p[0] === "article") vArticle(p[1]);
    else if (p[0] === "fournisseurs") vFolders();
    else if (p[0] === "fournisseur") vFolder(p[1]);
    else if (p[0] === "medias") vMedias(p[1]);
    else if (p[0] === "recherche") vSearch(p.slice(1).join("/"));
    else if (p[0] === "tableau") vHome();
    else if (p[0] === "bornes") vBornes(p[1], p[2]);
    else if (p[0] === "cat") vCat(p[1], p[2]);
    else if (p[0] === "tpe") vTpe(p[1]);
    else if (p[0] === "devis") vDevis();
    else vBornes();
    if (p[0] !== "recherche") { $("#search").value = ""; }
    window.scrollTo(0, 0);
  }

  /* ---------- modal / lightbox ---------- */
  const modal = $("#modal"), box = $("#modalBox");
  let mi = -1, mg;
  function openMedia(i) {
    const viewable = (f) => f && (f.kind === "image" || f.kind === "video" || f.kind === "texte");
    if (!viewable(currentList[i])) return;
    mi = i;
    mg = currentList[i]._g;
    const f = currentList[i];
    if (f.kind === "image") box.innerHTML = `<img src="${f.url}" alt=""><div class="cap">${esc(f.title || "")}</div>`;
    else if (f.kind === "video") box.innerHTML = `<video src="${f.url}" controls autoplay playsinline></video><div class="cap">${esc(f.title || "")} · <a href="${f.url}" download style="color:#9cc4ff">télécharger</a></div>`;
    else box.innerHTML = `<div class="txtbox"><h3 style="margin-bottom:12px">${esc(f.title)}</h3>${linkify(f.text || "")}</div>`;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }
  function step(d) {
    for (let j = mi + d; j >= 0 && j < currentList.length; j += d) {
      if (currentList[j]._g !== mg) return;   // on reste dans les médias du même produit
      if (["image", "video", "texte"].includes(currentList[j].kind)) return openMedia(j);
    }
  }
  function closeModal() { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); box.innerHTML = ""; }
  $("#modalClose").onclick = closeModal;
  $("#modalPrev").onclick = () => step(-1);
  $("#modalNext").onclick = () => step(1);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
  view.addEventListener("click", (e) => {
    const t = e.target.closest("[data-media]");
    if (t) { e.preventDefault(); openMedia(+t.dataset.media); }
  });

  /* ---------- search / menu ---------- */
  let tmr;
  $("#search").addEventListener("input", (e) => {
    clearTimeout(tmr);
    const q = e.target.value.trim();
    tmr = setTimeout(() => {
      if (q.length >= 2) { history.replaceState(null, "", "#/recherche/" + encodeURIComponent(q)); vSearch(q); }
      else if (!q && location.hash.startsWith("#/recherche")) location.hash = "#/";
    }, 220);
  });
  $("#menuBtn").onclick = () => { $("#sidebar").classList.add("open"); $("#scrim").classList.add("open"); };
  $("#scrim").onclick = () => { $("#sidebar").classList.remove("open"); $("#scrim").classList.remove("open"); };

  $("#excelLink").href = D.excel;
  { const db = $("#devisTop"); if (db) { db.hidden = false; db.innerHTML = I.devis + "<span>Devis</span>"; } }
  if (D.tpe) { const tb = $("#tpeTop"); if (tb) { tb.hidden = false; tb.innerHTML = I.tpe + "<span>TPE non bancaires</span>"; } }
  $("#year").textContent = new Date().getFullYear();
  $("#gen").textContent = "Données mises à jour le " + D.generated;
  buildNav();
  if (window.AKEED_BOT) { try { window.AKEED_BOT.init({ items, esc, norm, onePiece, fmtN, shortProduct, supInfo, FGROUPS, T, D, fItems, variantItems: varItems }); } catch (e) { console.warn("assistant", e); } }
  window.addEventListener("hashchange", route);
  route();
};
