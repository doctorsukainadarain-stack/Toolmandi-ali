/* ==========================================================================
   Toolmandi — application logic
   Renders catalog from data.js, handles filter/search/sort, product detail,
   and a localStorage cart with a slide-in drawer. Vanilla JS, no build step.
   ========================================================================== */
(function () {
  "use strict";
  const { CATEGORIES, PRODUCTS } = window.TOOLMANDI;
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const catById = (id) => CATEGORIES.find((c) => c.id === id);
  const fmt = (n) => "Rs " + Number(n).toLocaleString("en-PK");
  const EMOJI = {
    "PUBG": "🔫", "Free Fire": "🔥", "Mobile Legends": "⚔️", "Call of Duty": "🎯",
    "Genshin": "🌠", "Valorant": "🎯", "Roblox": "🟥", "Steam": "🎮", "League": "🛡️",
    "Google Play": "▶️", "iTunes": "🍎", "Apple": "🍎", "PlayStation": "🎮", "Xbox": "🟩",
    "Razer": "🐍", "Amazon": "📦", "Netflix": "🎬", "Clash": "⚔️", "CS2": "🔪",
    "Dota": "🗡️", "Rust": "🔩", "Fortnite": "🚌",
  };
  const emojiFor = (p) => {
    for (const k in EMOJI) if (p.title.includes(k)) return EMOJI[k];
    return catById(p.cat)?.icon || "🎮";
  };
  const thumbBg = (p) => {
    const a = catById(p.cat)?.accent || "#7c3aed";
    return `background: radial-gradient(circle at 50% 20%, ${a}55, transparent 60%), linear-gradient(160deg, #1b1733, #0d0b1a);`;
  };

  /* ------------------------------------------------------------------ Cart */
  const CART_KEY = "toolmandi_cart";
  const getCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } };
  const setCart = (c) => { localStorage.setItem(CART_KEY, JSON.stringify(c)); renderCartCount(); renderDrawer(); };
  function addToCart(id, qty = 1) {
    const cart = getCart();
    const found = cart.find((i) => i.id === id);
    if (found) found.qty += qty; else cart.push({ id, qty });
    setCart(cart);
    const p = PRODUCTS.find((x) => x.id === id);
    toast(`Added <b>${p.title}</b> to cart`);
  }
  function removeFromCart(id) { setCart(getCart().filter((i) => i.id !== id)); }
  function cartCount() { return getCart().reduce((n, i) => n + i.qty, 0); }
  function cartTotal() {
    return getCart().reduce((s, i) => {
      const p = PRODUCTS.find((x) => x.id === i.id);
      return s + (p ? p.price * i.qty : 0);
    }, 0);
  }
  function renderCartCount() {
    const el = $(".cart-count");
    if (el) { const n = cartCount(); el.textContent = n; el.style.display = n ? "grid" : "none"; }
  }

  /* ---------------------------------------------------------------- Toast */
  let toastWrap;
  function toast(html) {
    if (!toastWrap) { toastWrap = document.createElement("div"); toastWrap.className = "toast-wrap"; document.body.appendChild(toastWrap); }
    const t = document.createElement("div");
    t.className = "toast"; t.innerHTML = `<span>✅</span><span>${html}</span>`;
    toastWrap.appendChild(t);
    setTimeout(() => { t.style.opacity = "0"; t.style.transform = "translateY(10px)"; t.style.transition = "all .3s"; setTimeout(() => t.remove(), 300); }, 2200);
  }

  /* --------------------------------------------------------- Card markup */
  function productCard(p) {
    const cat = catById(p.cat);
    return `
      <article class="card" data-reveal="scale">
        <a class="card-thumb" style="${thumbBg(p)}" href="product.html?id=${p.id}" aria-label="${p.title}">
          <span class="shine"></span>
          ${p.tag ? `<span class="badge">${p.tag}</span>` : ""}
          <span class="badge disc">-${p.discountPct}%</span>
          <span class="emoji">${emojiFor(p)}</span>
        </a>
        <div class="card-body">
          <span class="card-cat">${cat ? cat.name : ""}</span>
          <h3><a href="product.html?id=${p.id}">${p.title}</a></h3>
          <p class="variant">${p.variant}</p>
          <div class="rating">★ ${p.rating} <span class="rev">(${p.reviews.toLocaleString()})</span></div>
          <div class="price-row">
            <span class="price">${fmt(p.price)}</span>
            <span class="was">${fmt(p.wasPrice)}</span>
          </div>
          <div class="meta"><span>⚡ ${p.delivery}</span><span class="seller-tag"><i class="dot"></i>${p.seller}</span></div>
        </div>
        <div class="card-foot">
          <button class="btn block sm" data-add="${p.id}">Add to Cart</button>
        </div>
      </article>`;
  }

  /* ----------------------------------------------------- Home: featured */
  function renderFeatured() {
    const host = $("#featured-grid");
    if (!host) return;
    // "cheapest deals" = highest discount, take 8
    const deals = [...PRODUCTS].sort((a, b) => b.discountPct - a.discountPct).slice(0, 8);
    host.innerHTML = deals.map(productCard).join("");
  }
  function renderCategories() {
    const host = $("#cat-grid");
    if (!host) return;
    host.innerHTML = CATEGORIES.map((c) => `
      <a class="cat-card" style="--c:${c.accent}" href="products.html?cat=${c.id}" data-reveal>
        <span class="ic">${c.icon}</span>
        <h3>${c.name}</h3>
        <p>${c.blurb}</p>
        <small style="color:var(--muted)">${PRODUCTS.filter((p) => p.cat === c.id).length} listings</small>
        <span class="arrow">→</span>
      </a>`).join("");
  }

  /* --------------------------------------------------- Catalog page */
  function renderCatalog() {
    const grid = $("#catalog-grid");
    if (!grid) return;
    const params = new URLSearchParams(location.search);
    const state = { cat: params.get("cat") || "all", q: "", sort: "popular" };

    const chipHost = $("#cat-chips");
    if (chipHost) {
      chipHost.innerHTML =
        `<button class="chip" data-cat="all">All</button>` +
        CATEGORIES.map((c) => `<button class="chip" data-cat="${c.id}">${c.icon} ${c.name}</button>`).join("");
    }

    function apply() {
      let list = PRODUCTS.slice();
      if (state.cat !== "all") list = list.filter((p) => p.cat === state.cat);
      if (state.q) {
        const q = state.q.toLowerCase();
        list = list.filter((p) => (p.title + " " + p.variant + " " + p.seller).toLowerCase().includes(q));
      }
      switch (state.sort) {
        case "low":  list.sort((a, b) => a.price - b.price); break;
        case "high": list.sort((a, b) => b.price - a.price); break;
        case "disc": list.sort((a, b) => b.discountPct - a.discountPct); break;
        case "rating": list.sort((a, b) => b.rating - a.rating); break;
        default: list.sort((a, b) => b.reviews - a.reviews);
      }
      grid.innerHTML = list.length ? list.map(productCard).join("")
        : `<p class="results-meta">No products match your search.</p>`;
      // reveal immediately (already in viewport context)
      $$("[data-reveal]", grid).forEach((el) => el.classList.add("in"));
      const meta = $("#results-meta");
      if (meta) meta.textContent = `${list.length} product${list.length !== 1 ? "s" : ""} found`;
      $$(".chip", chipHost).forEach((ch) => ch.classList.toggle("active", ch.dataset.cat === state.cat));
    }

    if (chipHost) chipHost.addEventListener("click", (e) => {
      const ch = e.target.closest(".chip"); if (!ch) return;
      state.cat = ch.dataset.cat; apply();
    });
    const search = $("#search-input");
    if (search) search.addEventListener("input", (e) => { state.q = e.target.value.trim(); apply(); });
    const sortSel = $("#sort-select");
    if (sortSel) sortSel.addEventListener("change", (e) => { state.sort = e.target.value; apply(); });

    apply();
  }

  /* --------------------------------------------------- Product detail */
  function renderDetail() {
    const host = $("#product-detail");
    if (!host) return;
    const id = new URLSearchParams(location.search).get("id");
    const p = PRODUCTS.find((x) => x.id === id) || PRODUCTS[0];
    const cat = catById(p.cat);
    document.title = `${p.title} — Toolmandi`;
    let qty = 1;
    host.innerHTML = `
      <nav class="results-meta"><a href="index.html">Home</a> / <a href="products.html?cat=${p.cat}">${cat.name}</a> / ${p.title}</nav>
      <div class="pd">
        <div class="pd-media" style="${thumbBg(p)}" data-reveal="left">
          <span class="shine"></span>
          <span class="float">${emojiFor(p)}</span>
        </div>
        <div class="pd-info" data-reveal="right">
          <span class="card-cat">${cat.name}</span>
          <h1>${p.title}</h1>
          <p class="variant">${p.variant}</p>
          <div class="rating" style="font-size:1rem">★ ${p.rating} <span class="rev">(${p.reviews.toLocaleString()} reviews)</span></div>
          <div style="margin:18px 0">
            <span class="pd-price">${fmt(p.price)} <span class="rs"></span></span>
            <span class="pd-was">${fmt(p.wasPrice)}</span>
            <span class="badge disc" style="position:static;margin-left:8px">-${p.discountPct}%</span>
          </div>
          <ul class="pd-list">
            <li><span class="k">Seller</span><span class="seller-tag"><i class="dot"></i>${p.seller}</span></li>
            <li><span class="k">Delivery</span>⚡ ${p.delivery}</li>
            <li><span class="k">In stock</span>${p.stock} available</li>
            <li><span class="k">Region</span>🇵🇰 Pakistan • PKR pricing</li>
          </ul>
          <div class="flex aic gap wrap" style="margin:18px 0">
            <div class="qty">
              <button data-q="-1" aria-label="decrease">−</button>
              <span id="qty-val">1</span>
              <button data-q="1" aria-label="increase">+</button>
            </div>
            <button class="btn" id="pd-add">Add to Cart</button>
            <button class="btn ghost" id="pd-buy">Buy Now</button>
          </div>
          <p class="disclaimer">Representative listing for demonstration. Prices are indicative PKR values, not a live g2g feed.</p>
        </div>
      </div>
      <section class="section" style="padding-top:60px">
        <div class="section-head"><h2>You may also like</h2></div>
        <div class="product-grid">${PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4).map(productCard).join("")}</div>
      </section>`;
    $$("[data-reveal]", host).forEach((el) => setTimeout(() => el.classList.add("in"), 60));
    const qv = $("#qty-val");
    $$("[data-q]", host).forEach((b) => b.addEventListener("click", () => {
      qty = Math.max(1, Math.min(p.stock, qty + parseInt(b.dataset.q, 10))); qv.textContent = qty;
    }));
    $("#pd-add").addEventListener("click", () => addToCart(p.id, qty));
    $("#pd-buy").addEventListener("click", () => { addToCart(p.id, qty); openDrawer(); });
  }

  /* --------------------------------------------------- Cart drawer */
  function buildDrawer() {
    if ($(".drawer")) return;
    const backdrop = document.createElement("div"); backdrop.className = "drawer-backdrop";
    const drawer = document.createElement("aside"); drawer.className = "drawer";
    drawer.innerHTML = `
      <div class="drawer-head"><h3 class="mb-0">Your Cart 🛒</h3><button class="icon-btn" id="drawer-close">✕</button></div>
      <div class="drawer-body" id="drawer-body"></div>
      <div class="drawer-foot">
        <div class="cart-total"><span>Total</span><span id="cart-total-val">Rs 0</span></div>
        <button class="btn block" id="checkout-btn">Proceed to Checkout</button>
        <p class="disclaimer center" style="margin:10px 0 0">Demo checkout — no real payment is processed.</p>
      </div>`;
    document.body.append(backdrop, drawer);
    backdrop.addEventListener("click", closeDrawer);
    $("#drawer-close").addEventListener("click", closeDrawer);
    $("#checkout-btn").addEventListener("click", () => {
      if (!getCart().length) { toast("Your cart is empty"); return; }
      toast("✅ Order placed! (demo)"); setCart([]); closeDrawer();
    });
  }
  function renderDrawer() {
    const body = $("#drawer-body"); if (!body) return;
    const cart = getCart();
    if (!cart.length) { body.innerHTML = `<div class="empty-cart">Your cart is empty.<br>Go grab a deal! 🎮</div>`; }
    else {
      body.innerHTML = cart.map((i) => {
        const p = PRODUCTS.find((x) => x.id === i.id); if (!p) return "";
        return `<div class="cart-item">
          <div class="ci-thumb" style="${thumbBg(p)}">${emojiFor(p)}</div>
          <div class="ci-info"><h4>${p.title}</h4><small>${p.variant} × ${i.qty}</small><div class="price">${fmt(p.price * i.qty)}</div></div>
          <button class="ci-remove" data-remove="${p.id}" aria-label="remove">✕</button>
        </div>`;
      }).join("");
    }
    const total = $("#cart-total-val"); if (total) total.textContent = fmt(cartTotal());
  }
  function openDrawer() { buildDrawer(); renderDrawer(); $(".drawer").classList.add("open"); $(".drawer-backdrop").classList.add("open"); }
  function closeDrawer() { const d = $(".drawer"), b = $(".drawer-backdrop"); if (d) d.classList.remove("open"); if (b) b.classList.remove("open"); }

  /* ------------------------------------------------------ Global events */
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) { e.preventDefault(); addToCart(add.dataset.add); return; }
    const rm = e.target.closest("[data-remove]");
    if (rm) { removeFromCart(rm.dataset.remove); return; }
    const open = e.target.closest("[data-open-cart]");
    if (open) { e.preventDefault(); openDrawer(); }
  });

  /* ------------------------------------------------------------- Init */
  document.addEventListener("DOMContentLoaded", () => {
    renderCategories();
    renderFeatured();
    renderCatalog();
    renderDetail();
    buildDrawer();
    renderCartCount();
    renderDrawer();
  });
})();
