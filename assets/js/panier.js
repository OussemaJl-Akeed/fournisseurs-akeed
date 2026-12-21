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
    if (t.classList.contains("cart-mini")) { add(p, 1); t.classList.add("ok"); setTimeout(() => t.classList.remove("ok"), 900); return; }
    const inp = t.querySelector(".cn");
    if (e.target.closest(".cm")) inp.value = Math.max(1, (+inp.value || 1) - 1);
    else if (e.target.closest(".cp")) inp.value = (+inp.value || 1) + 1;
    else if (e.target.closest(".cart-add")) {
      add(p, inp.value);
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
