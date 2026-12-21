/* Akeed · Panier de devis — Prod by Oussema Jl
 * Chaque produit peut être ajouté au panier (avec la quantité voulue). L'icône « Panier » en haut affiche
 * le nombre de produits ; un clic ouvre le devis Paypos avec tous les produits (nom, caractéristiques,
 * quantité et prix modifiables). Stockage : navigateur uniquement (localStorage). */
(function () {
  "use strict";
  const KEY = "akeed-cart-v1";
  const ICON = '<svg viewBox="0 0 24 24"><path d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h8.1a1.6 1.6 0 0 0 1.6-1.2L20.4 8H6.1"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>';
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let cart = [];
  try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); if (Array.isArray(v)) cart = v; } catch (e) {}

  function badge() {
    const b = document.getElementById("cartTop"); if (!b) return;
    const c = b.querySelector(".cnt");
    if (c) { c.textContent = cart.length; c.hidden = !cart.length; }
    b.title = cart.length ? cart.length + " produit(s) dans le panier — ouvrir le devis" : "Panier vide";
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} badge(); }
  function toast(msg) {
    let t = document.getElementById("cartToast");
    if (!t) { t = document.createElement("div"); t.id = "cartToast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("on");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("on"), 1800);
  }
  function add(p, qty) {
    qty = Math.max(1, Math.round(+qty || 1));
    const ex = cart.find((x) => x.id === p.id);
    if (ex) ex.qty = (+ex.qty || 0) + qty;
    else cart.push({ id: p.id, name: p.name || "", lines: (p.lines || []).join("\n"), qty, price: "" });
    save();
    toast((ex ? "Quantité mise à jour : " : "Ajouté au panier : ") + (p.name || "produit") + " × " + (ex ? ex.qty : qty));
  }
  /* animation « fly to cart » : l'image du produit vole vers l'icône du panier */
  function fly(from) {
    try {
      const target = document.getElementById("cartTop"); if (!target || !from.getBoundingClientRect) return;
      const host = from.closest(".card, .tcard, .bcard, .acard, tr, .detail-top") || from.parentElement;
      const img = host && host.querySelector("img");
      const sr = (img && img.getBoundingClientRect().width > 8 ? img : from).getBoundingClientRect();
      const tr = target.getBoundingClientRect();
      if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { bump(); return; }
      const size = 78, el = document.createElement("div");
      el.className = "cart-fly";
      if (img && img.src) el.style.backgroundImage = 'url("' + img.src + '")'; else el.innerHTML = ICON;
      const x0 = sr.left + sr.width / 2 - size / 2, y0 = sr.top + sr.height / 2 - size / 2;
      const x1 = tr.left + tr.width / 2 - size / 2, y1 = tr.top + tr.height / 2 - size / 2;
      el.style.cssText += `;width:${size}px;height:${size}px;left:${x0}px;top:${y0}px`;
      document.body.appendChild(el);
      const dx = x1 - x0, dy = y1 - y0, lift = Math.min(120, Math.abs(dy) * 0.35 + 40);
      const a = el.animate([
        { transform: "translate(0,0) scale(1)", opacity: 1, offset: 0 },
        { transform: `translate(${dx * 0.45}px,${dy * 0.45 - lift}px) scale(.72) rotate(8deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px,${dy}px) scale(.12) rotate(18deg)`, opacity: .35, offset: 1 },
      ], { duration: 760, easing: "cubic-bezier(.45,.05,.55,.95)" });
      a.onfinish = () => { el.remove(); bump(); };
      setTimeout(() => { el.remove(); }, 1500);
    } catch (e) { bump(); }
  }
  function bump() {
    const b = document.getElementById("cartTop"); if (!b) return;
    b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
    setTimeout(() => b.classList.remove("bump"), 600);
  }
  const enc = (p) => encodeURIComponent(JSON.stringify(p));
  /* contrôle complet : quantité − / + et bouton « Ajouter au panier » */
  function ctl(p) {
    return `<div class="cart-ctl" data-cart="${enc(p)}"><span class="cq"><button type="button" class="cm" aria-label="Moins">−</button><input class="cn" type="number" min="1" value="1" aria-label="Quantité"><button type="button" class="cp" aria-label="Plus">+</button></span><button type="button" class="btn primary cart-add">${ICON} Ajouter au panier</button></div>`;
  }
  /* petite icône panier (cartes, tableaux) : ajoute 1 pièce */
  function mini(p) {
    return `<button type="button" class="cart-mini" data-cart="${enc(p)}" title="Ajouter au panier" aria-label="Ajouter au panier">${ICON}</button>`;
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".cart-ctl, .cart-mini"); if (!t) return;
    if (e.target.classList && e.target.classList.contains("cn")) { e.stopPropagation(); return; }
    e.preventDefault(); e.stopPropagation();
    let p; try { p = JSON.parse(decodeURIComponent(t.dataset.cart)); } catch (x) { return; }
    if (t.classList.contains("cart-mini")) { fly(t); add(p, 1); t.classList.add("ok"); setTimeout(() => t.classList.remove("ok"), 900); return; }
    const inp = t.querySelector(".cn");
    if (e.target.closest(".cm")) inp.value = Math.max(1, (+inp.value || 1) - 1);
    else if (e.target.closest(".cp")) inp.value = (+inp.value || 1) + 1;
    else if (e.target.closest(".cart-add")) {
      fly(t); add(p, inp.value);
      const b = t.querySelector(".cart-add"), old = b.innerHTML; b.innerHTML = ICON + " Ajouté ✓"; b.classList.add("ok");
      setTimeout(() => { b.innerHTML = old; b.classList.remove("ok"); }, 1400);
    }
  }, true);
  document.addEventListener("DOMContentLoaded", badge);

  window.AKEED_CART = {
    icon: ICON, ctl, mini, add, badge, esc,
    get: () => cart, set: (a) => { cart = a; save(); }, clear: () => { cart = []; save(); },
  };
  badge();
})();
