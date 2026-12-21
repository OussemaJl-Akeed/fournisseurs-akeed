/* Akeed · Devis Paypos — Prod by Oussema Jl
 * Génère un devis PDF identique (format A4, dimensions, polices, positions) au modèle
 * « DEVIS_PAYPOS_TSAST.pdf ». Aucune bibliothèque externe : fonctionne hors ligne.
 * Le logo et le cachet viennent des données chiffrées du site (window.AKEED_START → D.devisAssets). */
(function () {
  "use strict";
  const W = {"R": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 250, 333, 408, 500, 500, 833, 778, 180, 333, 333, 500, 564, 250, 333, 250, 278, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 278, 278, 564, 564, 564, 444, 921, 722, 667, 667, 722, 611, 556, 722, 722, 333, 389, 722, 611, 889, 722, 722, 556, 722, 667, 556, 611, 722, 722, 944, 722, 722, 611, 333, 278, 333, 469, 500, 333, 444, 500, 444, 500, 444, 333, 500, 500, 278, 278, 500, 278, 778, 500, 500, 500, 500, 333, 389, 278, 500, 500, 722, 500, 500, 444, 480, 200, 480, 541, 250, 250, 0, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 0, 250, 0, 0, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 0, 250, 250, 250, 333, 500, 500, 500, 500, 200, 500, 333, 760, 276, 500, 564, 333, 760, 333, 400, 564, 300, 300, 333, 500, 453, 250, 333, 300, 310, 500, 750, 750, 750, 444, 722, 722, 722, 722, 722, 722, 889, 667, 611, 611, 611, 611, 333, 333, 333, 333, 722, 722, 722, 722, 722, 722, 722, 564, 722, 722, 722, 722, 722, 722, 556, 500, 444, 444, 444, 444, 444, 444, 667, 444, 444, 444, 444, 444, 278, 278, 278, 278, 500, 500, 500, 500, 500, 500, 500, 564, 500, 500, 500, 500, 500, 500, 500, 500], "B": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 250, 333, 555, 500, 500, 1000, 833, 278, 333, 333, 500, 570, 250, 333, 250, 278, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 333, 333, 570, 570, 570, 500, 930, 722, 667, 722, 722, 667, 611, 778, 778, 389, 500, 778, 667, 944, 722, 778, 611, 778, 722, 556, 667, 722, 722, 1000, 722, 722, 667, 333, 278, 333, 581, 500, 333, 500, 556, 444, 556, 444, 333, 500, 556, 278, 333, 556, 278, 833, 556, 500, 556, 556, 444, 389, 333, 556, 500, 722, 500, 500, 444, 394, 220, 394, 520, 250, 250, 0, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 0, 250, 0, 0, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 0, 250, 250, 250, 333, 500, 500, 500, 500, 220, 500, 333, 747, 300, 500, 570, 333, 747, 333, 400, 570, 300, 300, 333, 556, 540, 250, 333, 300, 330, 500, 750, 750, 750, 500, 722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 389, 389, 389, 389, 722, 722, 778, 778, 778, 778, 778, 570, 778, 722, 722, 722, 722, 722, 611, 556, 500, 500, 500, 500, 500, 500, 722, 444, 444, 444, 444, 444, 278, 278, 278, 278, 500, 556, 500, 500, 500, 500, 500, 570, 500, 556, 556, 556, 556, 500, 556, 500]};
  const PW = 595.4, PH = 841.8;

  /* ---------- encodage WinAnsi (cp1252) + largeur du texte ---------- */
  const CP = { 8364: 128, 8218: 130, 402: 131, 8222: 132, 8230: 133, 8224: 134, 8225: 135, 710: 136, 8240: 137, 352: 138, 8249: 139, 338: 140, 381: 142, 8216: 145, 8217: 146, 8220: 147, 8221: 148, 8226: 149, 8211: 150, 8212: 151, 732: 152, 8482: 153, 353: 154, 8250: 155, 339: 156, 382: 158, 376: 159 };
  const code = (ch) => { const c = ch.charCodeAt(0); return c < 256 ? c : (CP[c] || 63); };
  const tw = (s, size, bold) => { const t = bold ? W.B : W.R; let w = 0; for (const ch of String(s)) w += t[code(ch)] || 0; return (w * size) / 1000; };
  const pdfStr = (s) => { let o = "("; for (const ch of String(s)) { const c = code(ch); if (c === 40 || c === 41 || c === 92) o += "\\" + String.fromCharCode(c); else if (c < 32 || c > 126) o += "\\" + c.toString(8).padStart(3, "0"); else o += String.fromCharCode(c); } return o + ")"; };
  const f3 = (n) => (Math.round(n * 1000) / 1000).toFixed(3);
  const n2 = (n) => (Math.round(n * 100) / 100).toString();
  const grp = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const fmtQty = (q) => grp(String(Math.round(q)));
  const fmtMoney = (v) => { const [a, b] = f3(v).split("."); return grp(a) + "." + b; };
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  /* ---------- dimensions d'un JPEG ---------- */
  function jpegInfo(u) {
    let i = 2;
    while (i < u.length) {
      if (u[i] !== 0xff) { i++; continue; }
      const m = u[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: (u[i + 5] << 8) | u[i + 6], w: (u[i + 7] << 8) | u[i + 8], comps: u[i + 9] };
      i += 2 + ((u[i + 2] << 8) | u[i + 3]);
    }
    return { w: 1, h: 1, comps: 3 };
  }

  /* ---------- construction du PDF ---------- */
  function build(d, A) {
    const out = []; // opérations de la page (texte PDF)
    const Y = (y) => (PH - y).toFixed(2);
    const X = (x) => x.toFixed(2);
    const rect = (x0, y0, x1, y1, g) => out.push(`${g === undefined ? 0 : g} g ${X(x0)} ${Y(y1)} ${(x1 - x0).toFixed(2)} ${(y1 - y0).toFixed(2)} re f`);
    const text = (x, top, s, size, bold, align, rx) => {
      s = String(s); if (!s) return;
      const w = tw(s, size, bold);
      if (align === "c") x = x - w / 2; else if (align === "r") x = rx - w;
      out.push(`BT /${bold ? "F2" : "F1"} ${size} Tf 0 g 1 0 0 1 ${X(x)} ${Y(top + size * 0.891)} Tm ${pdfStr(s)} Tj ET`);
    };

    /* en-tête Paypos */
    if (A.logo) out.push(`q ${(120).toFixed(2)} 0 0 ${(59.2).toFixed(2)} 46.50 ${Y(96.2)} cm /Im1 Do Q`);
    ["Tel : 71 882 550 / Fax :", "Email: info@paypos.tn", "Adresse : 10 AV SLIMANE BEN SLIMANE DIAR ONS J5D 2092 MANAR II", "M.F. : 1365678A/A/M/000", "R.C. : B09174922014"]
      .forEach((t, i) => text(196.6, [42.5, 52.4, 62.2, 71.8, 81.6][i], t, 8.6, true));
    text(46.6, 137.0, "Devis", 22, true);

    /* validité / n° devis / date */
    const vx = [46.8, 131.6, 216.7, 271.7];
    vx.forEach((x) => rect(x, 171, x + 0.6, 200.6));
    [171, 186, 200].forEach((y) => rect(46.8, y, 272.3, y + 0.6));
    text(50.8, 174.4, "Validité", 8.6, true); text(135.9, 174.4, "N° Devis", 8.6, true); text(220.9, 174.4, "Date", 8.6, true);
    text(50.8, 188.8, d.validite, 8.6, true); text(135.9, 188.8, d.numDevis, 8.6, true); text(220.9, 188.8, d.dateText, 8.6, true);

    /* cadre client */
    rect(316.1, 118, 549.0, 119.2); rect(316.1, 145, 549.0, 146.2); rect(316.1, 200.2, 549.0, 201.4);
    rect(316.1, 118, 317.3, 201.4); rect(547.8, 118, 549.0, 201.4);
    text(320.7, 125.2, d.clientName, 13, true);
    let cy = 154.0;
    d.clientLines.forEach((line) => {
      let cur = "";
      line.split(" ").forEach((w) => { const t = (cur + " " + w).trim(); if (tw(t, 8.6, true) > 224 && cur) { text(320.7, cy, cur, 8.6, true); cy += 9.8; cur = w; } else cur = t; });
      text(320.7, cy, cur, 8.6, true); cy += 9.8;
    });

    /* tableau principal */
    const cart = d.cart && d.cart.length ? d.cart : null;
    const top = 248, cols = [[42.6, 43.6], [257.7, 258.7], [332.7, 333.7], [432.7, 433.7], [553.0, 554.0]];
    const calcOne = (q, p) => { const ht = p === null ? null : q * p; const tva = ht === null ? null : Math.round(ht * d.tva * 10) / 1000; return { q, p, ht, tva, ttc: ht === null ? null : ht + tva }; };
    let rows, n, bot, calc;
    rect(42.6, 227, 554.0, 228); rect(42.6, 247, 554.0, 248);
    [["DESIGNATION", 150.65], ["QTE", 295.7], ["PRIX UNIT. HT", 383.2], ["MONTANT HT", 493.35]].forEach(([t, c]) => text(c, 231.4, t, 10.6, true, "c"));
    if (!cart) {
      rows = d.rows; n = Math.max(1, rows.length);
      const desLines = d.designLines;
      const desH = 14.5 + desLines.length * 11.6;
      const bodyH = Math.max(n * 20.5, desH + 14); bot = top + bodyH;
      cols.forEach(([a0, b0]) => rect(a0, 227, b0, bot + 1));
      rect(42.6, bot, 554.0, bot + 1);
      const pitch = bodyH / n;
      for (let i = 1; i < n; i++) out.push(`0.6 G 0.4 w ${X(258.7)} ${Y(top + i * pitch)} m ${X(553.0)} ${Y(top + i * pitch)} l S 0 G`);
      let dy = top + Math.max(5, (bodyH - desH) / 2 - 9.75); // même position que le modèle TSAST pour une désignation courte
      text(150.65, dy, d.designTitle, 12, true, "c"); dy += 14.5;
      desLines.forEach((t) => { text(150.65, dy, t, 10.6, false, "c"); dy += 11.6; });
      calc = rows.map((r) => calcOne(+r.qty || 0, r.price === "" || r.price === null || isNaN(+r.price) ? null : +r.price));
      calc.forEach((r, i) => {
        const t0 = top + i * pitch + (pitch - 11.8) / 2;
        text(295.7, t0, fmtQty(r.q), 10.6, false, "c");
        if (r.p !== null) { text(0, t0, f3(r.p), 10.6, false, "r", 429.2); text(0, t0, fmtMoney(r.ht), 10.6, false, "r", 549.6); }
      });
    } else {
      /* mode panier : une ligne par produit (nom, caractéristiques, quantité, prix) */
      const wrap = (str, size, bold, maxw) => { const o = []; let cur = ""; String(str).split(/\s+/).forEach((w) => { const t = (cur + " " + w).trim(); if (tw(t, size, bold) > maxw && cur) { o.push(cur); cur = w; } else cur = t; }); if (cur) o.push(cur); return o; };
      const mk = (withSpecs) => cart.map((it) => {
        const nm = wrap(it.name || "", 10.6, true, 205).slice(0, 2);
        const sp = withSpecs ? lines(it.lines).map((l) => wrap(l, 8.8, false, 205)[0]).slice(0, 4) : [];
        return { it, nm, sp, h: Math.max(24, 8 + nm.length * 12 + sp.length * 10.3 + 6) };
      });
      let L = mk(true), tot = L.reduce((a0, r) => a0 + r.h, 0);
      if (tot > 330) { L = mk(false); tot = L.reduce((a0, r) => a0 + r.h, 0); }
      if (tot > 330) { const k = 330 / tot; L.forEach((r) => (r.h *= k)); tot = 330; }
      const bodyH = Math.max(tot, 30); bot = top + bodyH; n = 1;
      cols.forEach(([a0, b0]) => rect(a0, 227, b0, bot + 1));
      rect(42.6, bot, 554.0, bot + 1);
      let y = top, sq = 0, sht = 0, stva = 0, sttc = 0;
      L.forEach((r, i) => {
        if (i > 0) out.push(`0.6 G 0.4 w ${X(43.6)} ${Y(y)} m ${X(553.0)} ${Y(y)} l S 0 G`);
        const ch = r.nm.length * 12 + r.sp.length * 10.3;
        let ty = y + (r.h - ch) / 2 - 1;
        r.nm.forEach((t) => { text(150.65, ty, t, 10.6, true, "c"); ty += 12; });
        r.sp.forEach((t) => { text(150.65, ty, t, 8.8, false, "c"); ty += 10.3; });
        const c1 = calcOne(+r.it.qty || 0, r.it.price === "" || r.it.price === null || isNaN(+r.it.price) ? null : +r.it.price);
        const t0 = y + (r.h - 11.8) / 2;
        text(295.7, t0, fmtQty(c1.q), 10.6, false, "c");
        if (c1.p !== null) { text(0, t0, f3(c1.p), 10.6, false, "r", 429.2); text(0, t0, fmtMoney(c1.ht), 10.6, false, "r", 549.6); sq += c1.q; sht += c1.ht; stva += c1.tva; sttc += c1.ttc; } else sq += c1.q;
        y += r.h;
      });
      calc = [{ q: sq, p: null, ht: sht, tva: stva, ttc: sttc }];
    }

    /* totaux par quantité */
    text(42.6, bot + 16.5, cart ? "TOTAL GENERAL (en DT)" : "TOTAUX PAR QUANTITE (en DT)", 11, true);
    const ty = bot + 33.4, rh = 19.35, xv = [42.8, 149.9, 276.5, 403.1, 539.0];
    const y1 = ty + rh * (n + 1);
    const dv = (x, a, b) => { rect(x, a, x + 0.6, b); rect(x + 1.2, a, x + 1.8, b); };
    const dh = (y, a, b) => { rect(a, y, b, y + 0.6); rect(a, y + 1.2, b, y + 1.8); };
    xv.forEach((x) => dv(x, ty, y1 + 1.8));
    for (let k = 0; k < n + 2; k++) dh(ty + k * rh, xv[0], xv[4] + 1.8);
    ["QUANTITE", "TOTAL HT", "TVA " + (+d.tva).toFixed(2) + "%", "TOTAL TTC"].forEach((h, j) => text((xv[j] + 1.8 + xv[j + 1]) / 2, ty + 4.5, h, 10.6, true, "c"));
    calc.forEach((r, i) => {
      const t0 = ty + rh * (i + 1) + 3.9;
      text((xv[0] + 1.8 + xv[1]) / 2, t0, fmtQty(r.q), 10.6, true, "c");
      if (r.ht !== null) { text(0, t0, fmtMoney(r.ht), 10.6, false, "r", xv[2] - 3.2); text(0, t0, fmtMoney(r.tva), 10.6, false, "r", xv[3] - 3.2); text(0, t0, fmtMoney(r.ttc), 10.6, true, "r", xv[4] - 2.4); }
    });

    /* conditions */
    const cy0 = y1 + 1.8 + 13.1;
    text(42.6, cy0, "Conditions :", 10.6, true);
    d.conditions.forEach((t, i) => text(42.6, cy0 + 14.1 + i * 11.6, t, 10.0, false));

    /* ---------- assemblage du fichier PDF ---------- */
    const enc = (s) => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; };
    const content = out.join("\n");
    const chunks = [], offs = [];
    let len = 0;
    const push = (u) => { chunks.push(u); len += u.length; };
    const pushS = (s) => push(enc(s));
    const obj = (n, body) => { offs[n] = len; pushS(`${n} 0 obj\n${body}\nendobj\n`); };
    const imgObj = (n, u) => { const inf = jpegInfo(u); offs[n] = len; pushS(`${n} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${inf.w} /Height ${inf.h} /ColorSpace ${inf.comps === 1 ? "/DeviceGray" : "/DeviceRGB"} /BitsPerComponent 8 /Filter /DCTDecode /Length ${u.length} >>\nstream\n`); push(u); pushS("\nendstream\nendobj\n"); };
    pushS("%PDF-1.4\n");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> /XObject << ${A.logo ? "/Im1 7 0 R" : ""} >> >> /Contents 4 0 R >>`);
    offs[4] = len; pushS(`4 0 obj\n<< /Length ${content.length} >>\nstream\n`); push(enc(content)); pushS("\nendstream\nendobj\n");
    obj(5, "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>");
    obj(6, "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>");
    if (A.logo) imgObj(7, A.logo);
    obj(9, `<< /Title ${pdfStr("Devis " + d.numDevis)} /Producer ${pdfStr("Paypos Tunisie")} >>`);
    const xr = len, N = 10;
    pushS(`xref\n0 ${N}\n0000000000 65535 f \n`);
    for (let i = 1; i < N; i++) pushS(offs[i] === undefined ? "0000000000 65535 f \n" : String(offs[i]).padStart(10, "0") + " 00000 n \n");
    pushS(`trailer\n<< /Size ${N} /Root 1 0 R /Info 9 0 R >>\nstartxref\n${xr}\n%%EOF\n`);
    const res = new Uint8Array(len); let p = 0; chunks.forEach((c) => { res.set(c, p); p += c.length; });
    return res;
  }

  /* ---------- données du formulaire -> modèle de devis ---------- */
  const DEF = {
    numDevis: "DEV26/0090", date: "", validite: "30 jours",
    clientName: "TSAST",
    clientLines: "STE TUNISIA AND SAUDI ARABIA COMPANY FOR SMART TECHNOLOGY\nRNE : 1829530H\nRue Abou Hamed El Ghazali, Bouhsina 4000 Sousse",
    designTitle: "A92",
    designLines: "Android 13 - Quad-core 2.0 GHz\nRAM 3 Go / ROM 32 Go\nEcran tactile HD 5.5\"\nImprimante thermique 58 mm\nScanner 2D intégré\nBatterie 5000 mAh\n4G / Wi-Fi / Bluetooth\nCaméra arrière 5 MP",
    rows: [{ qty: 100, price: "" }, { qty: 200, price: "" }, { qty: 300, price: "" }],
    tva: 19, step: 1,
    conditions: "Prix en dinars tunisiens (DT). Timbre fiscal de 1,000 DT applicable à la facturation.\nValidité de l'offre : 30 jours.\nModalités de paiement : 50 % d'avance à la commande, le solde à la livraison.\nGarantie : 1 an.",
  };
  const lines = (s) => String(s || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  const todayText = () => { const d = new Date(); return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear(); };
  const isoToText = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? `${m[3]}/${m[2]}/${m[1]}` : todayText(); };
  const todayIso = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  function toModel(s, cart) {
    return { numDevis: s.numDevis, dateText: isoToText(s.date), validite: s.validite, clientName: s.clientName, clientLines: lines(s.clientLines),
      designTitle: s.designTitle, designLines: lines(s.designLines), rows: s.rows.filter((r) => r.qty !== "" && +r.qty > 0), tva: +s.tva || 0, conditions: lines(s.conditions), cart: cart ? cart.filter((x) => +x.qty > 0) : null };
  }

  /* ---------- interface ---------- */
  const KEY = "akeed-devis-v1";
  function load() { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v) return Object.assign({}, DEF, v, { date: v.date || todayIso() }); } catch (e) {} return Object.assign(JSON.parse(JSON.stringify(DEF)), { date: todayIso() }); }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function render(view, assets, ic) {
    const A = { logo: assets && assets.logo ? b64(assets.logo) : null };
    window.AKEED_DEVIS._A = A;
    const S = load();
    const C = window.AKEED_CART;
    const cartMode = !!(C && C.get().length);
    const model = () => toModel(S, cartMode ? C.get() : null);
    let url = "", tmr;
    view.innerHTML = `
      <div class="page-head"><div><h1>Créer un devis Paypos</h1><p>Remplissez à gauche : l'aperçu à droite est exactement le PDF qui sera exporté (même format que le devis TSAST).</p></div>
        <button class="btn primary big" id="dvExport">${ic.dl} Exporter le devis en PDF</button></div>
      <div class="dv-grid">
        <div class="dv-form">
          <div class="card dv-card"><h3>1 · Le devis</h3>
            <div class="dv-row3">
              <label>N° devis<input id="dvNum" value="${esc(S.numDevis)}"></label>
              <label>Date<input id="dvDate" type="date" value="${esc(S.date)}"></label>
              <label>Validité<input id="dvVal" value="${esc(S.validite)}"></label>
            </div></div>
          <div class="card dv-card"><h3>2 · Client</h3>
            <label>Nom du client (titre du cadre)<input id="dvCli" value="${esc(S.clientName)}"></label>
            <label>Raison sociale · RNE · adresse (une ligne par information)<textarea id="dvCliL" rows="4">${esc(S.clientLines)}</textarea></label></div>
          ${cartMode ? `<div class="card dv-card"><h3>3 · Produits du panier <small>${C.get().length} produit(s) — nom, caractéristiques, quantité et prix modifiables</small></h3>
            <div class="dv-tools"><label>Pas des boutons − / + du prix<select id="dvStep">${[0.5, 1, 2, 5, 10, 20].map((v) => `<option value="${v}" ${+S.step === v ? "selected" : ""}>${v} DT</option>`).join("")}</select></label></div>
            <div id="dvCart"></div>
            <div class="dv-add"><button class="btn sm" id="dvCartClear" type="button">Vider le panier</button><a class="btn sm" href="#/">+ Ajouter d'autres produits</a></div>
            <label class="dv-tva">TVA (%)<input id="dvTva" type="number" value="${esc(S.tva)}" min="0" step="1"></label></div>` : `<div class="card dv-card"><h3>3 · Produit</h3>
            <label>Nom du produit<input id="dvDes" value="${esc(S.designTitle)}"></label>
            <label>Caractéristiques (une ligne par caractéristique)<textarea id="dvDesL" rows="8">${esc(S.designLines)}</textarea></label></div>
          <div class="card dv-card"><h3>4 · Offres : quantités et prix <small>prix unitaire HT en DT</small></h3>
            <div class="dv-tools">
              <label>Pas des boutons − / +<select id="dvStep">${[0.5, 1, 2, 5, 10, 20].map((v) => `<option value="${v}" ${+S.step === v ? "selected" : ""}>${v} DT</option>`).join("")}</select></label>
              <label>Changer tous les prix de<span class="dv-pct"><input id="dvPct" type="number" value="5" min="0" step="1">%<button class="btn sm" id="dvPctUp" type="button">+ augmenter</button><button class="btn sm" id="dvPctDn" type="button">− baisser</button></span></label>
            </div>
            <div class="dv-rows" id="dvRows"></div>
            <div class="dv-add"><button class="btn sm" id="dvAdd" type="button">+ Ajouter une quantité</button>
              <button class="btn sm" data-preset="100,200,300" type="button">100 · 200 · 300</button>
              <button class="btn sm" data-preset="500,1000,2000" type="button">500 · 1000 · 2000</button></div>
            <label class="dv-tva">TVA (%)<input id="dvTva" type="number" value="${esc(S.tva)}" min="0" step="1"></label></div>`}
          <div class="card dv-card"><h3>5 · Conditions</h3>
            <label>Une condition par ligne<textarea id="dvCond" rows="5">${esc(S.conditions)}</textarea></label></div>
          <div class="dv-actions"><button class="btn primary big" id="dvExport2">${ic.dl} Exporter le devis en PDF</button><button class="btn" id="dvReset" type="button">Réinitialiser le devis</button></div>
        </div>
        <div class="dv-prev"><div class="dv-prev-head">Aperçu du PDF <span id="dvInfo"></span></div><iframe id="dvFrame" title="Aperçu du devis"></iframe></div>
      </div>`;
    const $ = (s) => view.querySelector(s);
    const rowsEl = $("#dvRows") || document.createElement("div");
    const money = (v) => fmtMoney(v);
    function rowsHtml() {
      rowsEl.innerHTML = S.rows.map((r, i) => {
        const q = +r.qty || 0, p = r.price === "" || isNaN(+r.price) ? null : +r.price;
        const ht = p === null ? null : q * p, ttc = ht === null ? null : ht + Math.round(ht * (+S.tva || 0) * 10) / 1000;
        return `<div class="dv-r" data-i="${i}">
          <label>Quantité<input class="q" type="number" min="1" value="${esc(r.qty)}"></label>
          <label>Prix unitaire HT (DT)<span class="pp"><button class="btn sm m" type="button" title="Baisser le prix">−</button><input class="p" type="number" step="0.001" min="0" value="${esc(r.price)}" placeholder="0.000"><button class="btn sm pl" type="button" title="Augmenter le prix">+</button></span></label>
          <div class="amt"><span>Total HT</span><b>${ht === null ? "—" : money(ht)}</b><span>Total TTC</span><b>${ttc === null ? "—" : money(ttc)}</b></div>
          <button class="btn sm x" type="button" title="Supprimer cette ligne">×</button></div>`;
      }).join("");
    }
    function refresh(now) {
      save(S);
      clearTimeout(tmr);
      tmr = setTimeout(() => {
        try {
          const bytes = build(model(), A);
          const blob = new Blob([bytes], { type: "application/pdf" });
          const u = URL.createObjectURL(blob);
          $("#dvFrame").src = u + "#toolbar=0&navpanes=0&view=FitH";
          if (url) URL.revokeObjectURL(url);
          url = u;
          $("#dvInfo").textContent = "· " + Math.round(bytes.length / 1024) + " Ko";
        } catch (e) { $("#dvInfo").textContent = "erreur : " + e.message; }
      }, now ? 0 : 280);
    }
    function sync() {
      S.numDevis = $("#dvNum").value; S.date = $("#dvDate").value; S.validite = $("#dvVal").value;
      S.clientName = $("#dvCli").value; S.clientLines = $("#dvCliL").value;
      if ($("#dvDes")) { S.designTitle = $("#dvDes").value; S.designLines = $("#dvDesL").value; }
      S.conditions = $("#dvCond").value; S.tva = $("#dvTva").value; S.step = +$("#dvStep").value;
      refresh();
    }
    ["#dvNum", "#dvDate", "#dvVal", "#dvCli", "#dvCliL", "#dvDes", "#dvDesL", "#dvCond", "#dvStep"].forEach((s) => { const e = $(s); if (e) e.addEventListener("input", sync); });
    $("#dvTva").addEventListener("input", () => { sync(); rowsHtml(); cartHtml(); });
    const setPrice = (i, v) => { S.rows[i].price = v === "" ? "" : Math.max(0, Math.round(v * 1000) / 1000); };
    rowsEl.addEventListener("input", (e) => {
      const r = e.target.closest(".dv-r"); if (!r) return; const i = +r.dataset.i;
      if (e.target.classList.contains("q")) S.rows[i].qty = e.target.value; else if (e.target.classList.contains("p")) S.rows[i].price = e.target.value;
      refresh();
      const q = +S.rows[i].qty || 0, p = S.rows[i].price === "" || isNaN(+S.rows[i].price) ? null : +S.rows[i].price;
      const b = r.querySelectorAll(".amt b");
      b[0].textContent = p === null ? "—" : money(q * p); b[1].textContent = p === null ? "—" : money(q * p + Math.round(q * p * (+S.tva || 0) * 10) / 1000);
    });
    rowsEl.addEventListener("click", (e) => {
      const r = e.target.closest(".dv-r"); if (!r) return; const i = +r.dataset.i; const st = +S.step || 1;
      const cur = S.rows[i].price === "" || isNaN(+S.rows[i].price) ? 0 : +S.rows[i].price;
      if (e.target.closest(".m")) setPrice(i, cur - st); else if (e.target.closest(".pl")) setPrice(i, cur + st);
      else if (e.target.closest(".x")) S.rows.splice(i, 1); else return;
      rowsHtml(); refresh();
    });
    const on = (sel, fn) => { const e = $(sel); if (e) e.onclick = fn; };
    on("#dvAdd", () => { const l = S.rows[S.rows.length - 1]; S.rows.push({ qty: l ? (+l.qty || 0) + 100 : 100, price: l ? l.price : "" }); rowsHtml(); refresh(); });
    view.querySelectorAll("[data-preset]").forEach((b) => (b.onclick = () => { const keep = S.rows.map((r) => r.price); S.rows = b.dataset.preset.split(",").map((q, i) => ({ qty: +q, price: keep[i] === undefined ? "" : keep[i] })); rowsHtml(); refresh(); }));
    const pct = (sign) => { const k = 1 + (sign * (+$("#dvPct").value || 0)) / 100; S.rows.forEach((r, i) => { if (r.price !== "" && !isNaN(+r.price)) setPrice(i, +r.price * k); }); rowsHtml(); refresh(); };
    on("#dvPctUp", () => pct(1)); on("#dvPctDn", () => pct(-1));
    const exportPdf = () => {
      const bytes = build(model(), A);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      a.download = "DEVIS_PAYPOS_" + String(S.numDevis || "devis").replace(/[^A-Za-z0-9_-]+/g, "-") + ".pdf";
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      // numéro suivant prêt pour le prochain devis
      const m = /^(.*?)(\d+)$/.exec(S.numDevis || "");
      if (m) { S.numDevis = m[1] + String(+m[2] + 1).padStart(m[2].length, "0"); $("#dvNum").value = S.numDevis; save(S); $("#dvInfo").textContent = "· PDF exporté, prochain n° : " + S.numDevis; }
    };
    $("#dvExport").onclick = exportPdf; $("#dvExport2").onclick = exportPdf;
    $("#dvReset").onclick = () => { if (confirm("Remettre le devis à zéro (client TSAST, produit A92, quantités 100/200/300, prix vides) ?")) { try { localStorage.removeItem(KEY); } catch (e) {} render(view, assets, ic); } };
    /* ---------- mode panier ---------- */
    const cartEl = $("#dvCart");
    function cartHtml() {
      if (!cartEl) return;
      cartEl.innerHTML = C.get().map((r, i) => {
        const q = +r.qty || 0, p = r.price === "" || isNaN(+r.price) ? null : +r.price;
        const ht = p === null ? null : q * p, ttc = ht === null ? null : ht + Math.round(ht * (+S.tva || 0) * 10) / 1000;
        return `<div class="dv-c" data-i="${i}">
          <div class="dv-cn"><label>Nom du produit<input class="nm" value="${esc(r.name)}"></label>
            <label>Caractéristiques (une par ligne)<textarea class="ln" rows="3">${esc(r.lines)}</textarea></label></div>
          <div class="dv-cr">
            <label>Quantité<span class="pp"><button class="btn sm m qm" type="button" title="Moins">−</button><input class="q" type="number" min="1" value="${esc(r.qty)}"><button class="btn sm pl qp" type="button" title="Plus">+</button></span></label>
            <label>Prix unitaire HT (DT)<span class="pp"><button class="btn sm m pm" type="button" title="Baisser le prix">−</button><input class="p" type="number" step="0.001" min="0" value="${esc(r.price)}" placeholder="0.000"><button class="btn sm pl pq" type="button" title="Augmenter le prix">+</button></span></label>
            <div class="amt"><span>Total HT</span><b>${ht === null ? "—" : money(ht)}</b><span>Total TTC</span><b>${ttc === null ? "—" : money(ttc)}</b></div>
            <button class="btn sm x" type="button" title="Retirer du panier">×</button></div></div>`;
      }).join("") + (C.get().length > 12 ? `<div class="dv-warn">Plus de 12 produits : les caractéristiques sont retirées du PDF pour qu'il tienne sur une page.</div>` : "");
    }
    if (cartEl) {
      const upd = (row, i) => {
        const r = C.get()[i], q = +r.qty || 0, p = r.price === "" || isNaN(+r.price) ? null : +r.price;
        const b = row.querySelectorAll(".amt b");
        b[0].textContent = p === null ? "—" : money(q * p); b[1].textContent = p === null ? "—" : money(q * p + Math.round(q * p * (+S.tva || 0) * 10) / 1000);
      };
      cartEl.addEventListener("input", (e) => {
        const row = e.target.closest(".dv-c"); if (!row) return; const i = +row.dataset.i, r = C.get()[i];
        if (e.target.classList.contains("nm")) r.name = e.target.value; else if (e.target.classList.contains("ln")) r.lines = e.target.value;
        else if (e.target.classList.contains("q")) r.qty = e.target.value; else if (e.target.classList.contains("p")) r.price = e.target.value;
        C.set(C.get()); upd(row, i); refresh();
      });
      cartEl.addEventListener("click", (e) => {
        const row = e.target.closest(".dv-c"); if (!row) return; const i = +row.dataset.i, r = C.get()[i], st = +S.step || 1;
        const cur = r.price === "" || isNaN(+r.price) ? 0 : +r.price;
        if (e.target.closest(".qm")) r.qty = Math.max(1, (+r.qty || 1) - 1);
        else if (e.target.closest(".qp")) r.qty = (+r.qty || 0) + 1;
        else if (e.target.closest(".pm")) r.price = Math.max(0, Math.round((cur - st) * 1000) / 1000);
        else if (e.target.closest(".pq")) r.price = Math.round((cur + st) * 1000) / 1000;
        else if (e.target.closest(".x")) { C.get().splice(i, 1); C.set(C.get()); if (!C.get().length) { render(view, assets, ic); return; } }
        else return;
        C.set(C.get()); cartHtml(); refresh();
      });
      on("#dvCartClear", () => { if (confirm("Vider le panier ? (le devis revient au mode « 1 produit »)")) { C.clear(); render(view, assets, ic); } });
      cartHtml();
    }
    rowsHtml(); refresh(true);
  }

  window.AKEED_DEVIS = { render, build, toModel, DEF };
})();
