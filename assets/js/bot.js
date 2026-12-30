/* Akeed · Assistant du site Fournisseurs — Prod by Oussema Jl
 * Assistant LOCAL et gratuit : il cherche dans les données du site (aucun serveur, aucune clé, rien n'est envoyé sur Internet).
 * Ce fichier se modifie à la main (la mise à jour du site ne le touche pas). */
window.AKEED_BOT = { init(A) {
  const { items, esc, norm, onePiece, fmtN, shortProduct, supInfo, FGROUPS, T, D } = A;
  const $ = (s) => document.querySelector(s);
  const name = (it) => (supInfo(it).brand || it.supplier) + " · " + shortProduct(it.product).slice(0, 60);
  const link = (it) => `<a href="#/article/${esc(it.id)}">${esc(name(it))}</a>`;
  const usd = (it) => { const r = onePiece(it); return r.val ? `<b>${fmtN(r.val, r.val % 1 ? 2 : 0)} USD</b> <small>(${esc(r.label)})</small>` : `<span style="color:var(--muted)">prix non reçu</span>`; };
  const act = (l) => l.filter((it) => !it.ecarte);
  const uniq = (l) => [...new Set(l)];
  const priced = (l) => l.map((it) => ({ it, p: onePiece(it) })).filter((x) => x.p.val).sort((a, b) => a.p.val - b.p.val);
  const list = (l, max = 8) => `<ul>${l.slice(0, max).map((it) => `<li>${link(it)} — ${usd(it)}</li>`).join("")}</ul>${l.length > max ? `<small>… et ${l.length - max} autres : ouvrez la catégorie dans le menu.</small>` : ""}`;
  const grp = (g, f) => A.fItems(FGROUPS.find((x) => x.id === g), FGROUPS.find((x) => x.id === g).filters.find((x) => x.id === f));
  const CATS = [
    [/depot|deposit|liasse/, "bornes", "deposit", "Deposit cash retail"],
    [/cash.?out|retrait/, "bornes", "cashout", "Cash out kiosk"],
    [/monnayeur|caisse automatique/, "bornes", "monnayeur", "Caisse monnayeur"],
    [/automatisation|processus|multiservice/, "bornes", "automatisation", "Automatisation processus"],
    [/information|info\b|publicit|affichage|kiosque? tactile/, "bornes", "information", "Borne information publicitaire"],
    [/accessoire|peripherique|composant/, "bornes", "peripheriques", "Accessoires & périphériques de borne"],
    [/non.?bancaire/, null, null, "TPE non bancaires"],
    [/soft.?pos/, "tpe", "softpos", "Solution Soft POS"],
    [/unattended|non.?surveill|integr/, "tpe", "unattended", "TPE unattended"],
    [/tpe.*bancaire|bancaire/, "tpe", "bancaire", "TPE bancaires"],
    [/borne|kiosk/, "bornes", "paiement", "Borne de paiement"],
  ];
  const TPEL = (t) => `<li><a href="#/tpe/${esc(t.id)}">${esc(t.brand)} ${esc(String(t.model).split("(")[0].trim())}</a> — ${t.price != null ? `<b>${fmtN(t.price)} USD</b> <small>(${esc(t.incoterm || "")})</small>` : "prix non reçu"}</li>`;
  function answer(q) {
    const n = norm(q);
    // recherche par référence produit (ex. « AK-B012 », « ak a007 », « BP001 », « akt003 »)
    const rm = n.match(/\b(?:ak[\s\-]?[a-z]{1,2}|bap|bp|dcr|cok|cm|bip)[\s\-]?\d{3}\b/);
    if (rm) {
      const key = rm[0].replace(/[\s\-]/g, ""), same = (r) => r && norm(r).replace(/[\s\-]/g, "") === key;
      const it = items.find((i) => same(i.ref));
      if (it) {
        const g = (it.fields.find((f) => /garantie/i.test(f.label)) || {}).value || "";
        return `<b>${esc(it.ref)}</b>${it.tn ? " · <b style='color:#16a34a'>FOURNISSEUR EN TUNISIE</b>" : ""}${it.ecarte ? " · <b style='color:#b91c1c'>ÉCARTÉ</b>" : ""}<br>${link(it)}<br>Statut : ${esc(it.ecarte ? "Écarté" + (it.ecarteWhy ? " — " + it.ecarteWhy : "") : ({ termine: "Terminé", partiel: "Infos partielles", attente: "En attente" }[it.status] || "—"))}<br>Prix 1 pièce : ${usd(it)}${g ? `<br>Garantie : ${esc(String(g).slice(0, 120))}` : ""}<br>Contact : ${esc((it.contact || "non indiqué").slice(0, 200))}${it.next ? `<br>Prochaine étape : ${esc(it.next.slice(0, 200))}` : ""}`;
      }
      const t = ((T && T.suppliers) || []).find((x) => same(x.ref));
      if (t) return `<b>${esc(t.ref)}</b>${t.tn ? " · <b style='color:#16a34a'>FOURNISSEUR EN TUNISIE</b>" : ""}<br><a href="#/tpe/${esc(t.id)}">${esc(t.brand)} ${esc(String(t.model).split("(")[0].trim())}</a><br>Prix : ${t.price != null ? `<b>${fmtN(t.price)} USD</b> <small>(${esc(t.incoterm || "")})</small>` : "non reçu"}${t.total != null ? `<br>Total ${esc(String(t.qty))} pièces : <b>${fmtN(t.total, 0)} USD</b>` : ""}<br>Statut : ${esc(t.status || "—")}${t.hs ? `<br>Code SH : ${esc(t.hs)}` : ""}${t.packing ? `<br>Packaging : ${esc(String(t.packing).slice(0, 160))}` : ""}${t.battery ? `<br>Batterie : ${esc(String(t.battery).slice(0, 140))}` : ""}<br>Contact : ${esc((t.contact || "non indiqué").slice(0, 200))}`;
      return `Aucun produit avec la référence ${esc(rm[0].toUpperCase())}. Les références ressemblent à BP001, BAP001, CM001, DCR001, COK001, BIP001 (bornes), AK-P001 / AK-A001 (POS et imprimantes), AK-K001 (composants de borne), AK-T001 (TPE non bancaires).`;
    }
    if (/^(salut|bonjour|salam|aslema|asslema|hello|hi|ahla|3aslema|ya3tik)/.test(n)) return "Aslema 👋 Je peux t'aider à trouver un produit, son prix pour 1 pièce, le moins cher d'une catégorie, un contact ou le statut d'une discussion. Essaie les suggestions ci-dessous.";
    if (/(combien|nombre|stat)/.test(n)) { const sup = new Set(items.map((i) => supInfo(i).brand || i.supplier)).size; return `Le site suit <b>${sup}</b> fournisseurs et <b>${items.length}</b> lignes produits, dont ${items.filter((i) => i.status === "termine").length} discussions terminées et ${items.filter((i) => i.ecarte).length} modèles écartés.${D.tpe ? ` Côté TPE non bancaires : ${D.tpe.suppliers.length} fournisseurs.` : ""}`; }
    const cheap = /(moins cher|pas cher|min|cheap|ar5as|arkhas|a9al|a9all)/.test(n), dear = /(plus cher|max|ghali|aghla)/.test(n);
    const cat = CATS.find((c) => c[0].test(n));
    if (cat && cat[1] === null) {
      if (!D.tpe) return "Les TPE non bancaires ne sont pas encore dans le site.";
      const S = D.tpe.suppliers.slice(), pr = S.filter((s) => s.price != null);
      const show = cheap ? pr.slice(0, 3) : dear ? pr.slice(-3).reverse() : S.slice(0, 9);
      return `TPE non bancaires (500 pièces, prix USD par pièce) — <a href="#/tpe">voir le comparatif</a> :<ul>${show.map(TPEL).join("")}</ul>`;
    }
    if (cat) {
      const all = uniq(grp(cat[1], cat[2])), l = act(all);
      if (!l.length) return all.length ? `${esc(cat[3])} : aucun modèle actif, ${all.length} modèle(s) écarté(s) :` + list(all) + `<a href="#/cat/${cat[1]}/${cat[2]}">Ouvrir la catégorie</a>` : `${esc(cat[3])} : aucun modèle pour l'instant. <a href="#/cat/${cat[1]}/${cat[2]}">Ouvrir la catégorie</a>`;
      const pr = priced(l);
      if (cheap || dear) {
        const p = cheap ? pr[0] : pr[pr.length - 1];
        return p ? `${cheap ? "Le moins cher" : "Le plus cher"} en <b>${esc(cat[3])}</b> (prix 1 pièce) : ${link(p.it)} — ${usd(p.it)}.` : "Aucun prix reçu dans cette catégorie.";
      }
      const sorted = pr.map((x) => x.it).concat(l.filter((i) => !pr.some((x) => x.it === i)));
      return `<b>${esc(cat[3])}</b> (${l.length}) du moins cher au plus cher — <a href="#/cat/${cat[1]}/${cat[2]}">ouvrir la catégorie</a> :` + list(sorted);
    }
    if (/(imprimante|printer|ticket)/.test(n)) { const l = act(uniq(A.variantItems("peripheriques", "imp-kiosk").concat(A.variantItems("peripheriques", "imp-bt")))); const pr = priced(l); if (cheap && pr[0]) return `Imprimante la moins chère : ${link(pr[0].it)} — ${usd(pr[0].it)}.`; return `Imprimantes (${l.length}) — <a href="#/bornes/peripheriques">ouvrir</a> :` + list(pr.map((x) => x.it).concat(l.filter((i) => !pr.some((x) => x.it === i)))); }
    if (/(en attente|attente|sans reponse|silencieux)/.test(n)) { const l = items.filter((i) => i.status === "attente" && !i.ecarte); return `En attente (${l.length}) :` + list(l); }
    if (/(termine|complet)/.test(n)) { const l = items.filter((i) => i.status === "termine" && !i.ecarte); return `Discussions terminées (${l.length}) :` + list(l); }
    if (/(ecarte)/.test(n)) { const l = items.filter((i) => i.ecarte); return `Modèles écartés (${l.length}) :` + list(l); }
    if (/(batterie|msds|un38|code sh|douane|packing)/.test(n) && D.tpe) return `Douane, packing et batterie des TPE non bancaires : <a href="#/tpe/tpe-transport">ouvrir le tableau</a>.`;
    // recherche libre : nom de fournisseur / modèle / contact
    const stop = new Set("prix contact contacts telephone tel numero mail email whatsapp de du la le les chez moi donne montre je veux cherche ou est quel quelle quels quelles combien coute cout garantie un une des pour sur avec produit modele".split(" "));
    const words = n.replace(/[^a-z0-9\-\s]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !stop.has(w));
    if (!words.length) return "Dis-moi un fournisseur, un modèle (ex. « Nexgo N92 ») ou une catégorie (ex. « le moins cher en TPE bancaire »).";
    const scored = items.map((it) => {
      const hay = norm([it.ref, it.supplier, supInfo(it).brand, it.product, it.category].join(" ")).replace(/[^a-z0-9\-\s]/g, " ");
      let s = 0; words.forEach((w) => { if (hay.includes(w)) s += w.length; });
      return { it, s };
    }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
    if (!scored.length) return "Je n'ai rien trouvé. Essaie un nom de fournisseur (Telpo, Nexgo, Topwise…), un modèle (N92, SK315…) ou une catégorie.";
    const best = scored.filter((x) => x.s === scored[0].s).map((x) => x.it);
    const wantContact = /(contact|telephone|tel\b|numero|mail|email|whatsapp|wechat|rakkam|nrmal)/.test(n);
    if (best.length === 1 || wantContact) {
      const it = best[0], g = (it.fields.find((f) => /garantie/i.test(f.label)) || {}).value || "";
      if (wantContact) return `Contact ${link(it)} :<br>${esc(it.contact || "non indiqué")}`;
      return `${link(it)}<br>Prix 1 pièce : ${usd(it)}${g ? `<br>Garantie : ${esc(String(g).slice(0, 120))}` : ""}${it.next ? `<br>Prochaine étape : ${esc(it.next.slice(0, 140))}` : ""}`;
    }
    return `J'ai trouvé ${scored.length} produit(s) :` + list(scored.map((x) => x.it), 6);
  }
  const msgs = $("#botMsgs");
  const add = (t, me) => { const d = document.createElement("div"); d.className = "bm " + (me ? "me" : "ai"); d[me ? "textContent" : "innerHTML"] = t; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; };
  add("Aslema 👋 Je suis l'assistant du site (gratuit, il cherche dans vos données fournisseurs). Pose-moi une question, par exemple le prix d'un modèle ou le moins cher d'une catégorie.");
  $("#botSugg").innerHTML = ["Le moins cher en TPE bancaire", "Bornes dépôt cash", "TPE non bancaires", "Prix Nexgo N92", "Contact Telpo", "Combien de fournisseurs ?"].map((s) => `<button type="button">${s}</button>`).join("");
  $("#botSugg").onclick = (e) => { if (e.target.tagName === "BUTTON") { $("#botInput").value = e.target.textContent; $("#botForm").requestSubmit(); } };
  $("#botFab").hidden = false;
  $("#botFab").onclick = () => { $("#bot").hidden = !$("#bot").hidden; if (!$("#bot").hidden) $("#botInput").focus(); };
  $("#botClose").onclick = () => ($("#bot").hidden = true);
  $("#botForm").onsubmit = (e) => { e.preventDefault(); const q = $("#botInput").value.trim(); if (!q) return; add(q, true); $("#botInput").value = ""; setTimeout(() => { let r; try { r = answer(q); } catch (err) { r = "Désolé, je n'ai pas réussi à répondre à cette question."; } add(r); }, 150); };
  $("#bot").addEventListener("click", (e) => { if (e.target.closest("a")) $("#bot").hidden = window.innerWidth < 700; });
} };
