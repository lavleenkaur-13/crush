/* ═══════ CRUSH — shared scripts (all pages) ═══════ */

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* product catalog — single source of truth for shop & cart */
const PRODUCTS = [
  { name: "Juicy Cherry", desc: "A juicy burst of sweet cherries.", price: 499, img: "images/product-juicy-cherry.jpg", rating: 4.9, tag: "Best Seller", cats: ["best"] },
  { name: "Lip Oil", desc: "Glassy shine, zero stickiness.", price: 599, img: "images/product-lip-oil.jpg", rating: 4.8, cats: ["best"] },
  { name: "Cherry Balm Pod", desc: "Balm, mirror & LED — on the go.", price: 649, img: "images/product-balm-pod.jpg", rating: 4.9, cats: [] },
  { name: "Lip Mist", desc: "A juicy spritz of hydration.", price: 549, img: "images/product-lip-mist.jpg", rating: 4.8, cats: [] },
  { name: "Lip Care Kit", desc: "Butter, oil, scrub & mask.", price: 1299, img: "images/product-lip-kit.jpg", rating: 4.8, tag: "Gift Set", cats: ["bundles"] },
  { name: "Plumping Gloss", desc: "Instant plump, high shine.", price: 649, img: "images/product-plumping-gloss.jpg", rating: 4.8, cats: ["new"] },
  { name: "Lip Serum", desc: "Hydrate, smooth & plump.", price: 799, img: "images/product-lip-serum.jpg", rating: 4.9, cats: ["new"] },
  { name: "Lip Sleeping Mask", desc: "Nourish & repair overnight.", price: 699, img: "images/product-sleeping-mask.jpg", rating: 4.9, cats: [] },
  { name: "Watermelon Lip Oil", desc: "Watermelon splash, glassy glide.", price: 599, img: "images/product-lip-oil-watermelon.jpg", rating: 4.8, cats: [] },
  { name: "Mini Discovery Set", desc: "5 minis. One juicy ritual.", price: 1499, img: "images/product-discovery-set.jpg", rating: 4.9, tag: "New", cats: ["new", "bundles"] }
];
const money = n => "₹" + n.toLocaleString("en-IN");

/* toast */
const toastEl = $("#toast");
let toastTimer;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
}

/* sticky nav + mobile menu */
const nav = $("#nav");
if (nav) addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 10), { passive: true });
const burger = $("#navBurger"), navLinks = $("#navLinks");
if (burger && navLinks) {
  burger.addEventListener("click", () => navLinks.classList.toggle("open"));
  $$("a", navLinks).forEach(a => a.addEventListener("click", () => navLinks.classList.remove("open")));
}

/* scroll reveal (works for dynamically added cards too) */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
function watchReveals(c = document) { $$(".reveal", c).forEach(el => io.observe(el)); }
watchReveals();

/* ── cart (localStorage, shared across pages) ── */
const CART_KEY = "crushCart";
function getCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch { return {}; } }
function setCart(c) { localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCartCount(); }
function updateCartCount() {
  const el = $("#cartCount");
  if (el) el.textContent = Object.values(getCart()).reduce((a, b) => a + b, 0);
}
updateCartCount();

/* add-to-bag via delegation (covers dynamic cards) */
document.addEventListener("click", e => {
  const btn = e.target.closest(".add-btn");
  if (!btn) return;
  const name = btn.dataset.name;
  const cart = getCart();
  cart[name] = (cart[name] || 0) + 1;
  setCart(cart);
  showToast(`${name} added to your bag 🍒`);
});

/* placeholder links (socials, legal, read-more) */
document.addEventListener("click", e => {
  const soon = e.target.closest("[data-soon]");
  if (!soon) return;
  e.preventDefault();
  showToast("This page is coming soon 🍒");
});

/* newsletter */
const newsForm = $("#newsForm");
if (newsForm) newsForm.addEventListener("submit", e => {
  e.preventDefault();
  showToast("You’re on the list! Juicy updates coming soon 🍒");
  newsForm.reset();
});

/* mini forms (contact / track order) */
$$(".mini-form").forEach(f => f.addEventListener("submit", e => {
  e.preventDefault();
  showToast(f.dataset.toast || "Done! 🍒");
  f.reset();
}));

/* ── overlays: search & account ── */
function bindOverlay(overlay, opener) {
  if (!overlay) return;
  if (opener) opener.addEventListener("click", () => {
    overlay.classList.add("open");
    const input = overlay.querySelector("input");
    if (input) setTimeout(() => input.focus(), 250);
  });
  overlay.addEventListener("click", e => {
    if (e.target === overlay || e.target.closest("[data-close]")) overlay.classList.remove("open");
  });
}
bindOverlay($("#searchOverlay"), $("#searchBtn"));
bindOverlay($("#accountOverlay"), $("#accountBtn"));
addEventListener("keydown", e => {
  if (e.key === "Escape") $$(".overlay.open").forEach(o => o.classList.remove("open"));
});

const searchForm = $("#searchForm");
if (searchForm) searchForm.addEventListener("submit", e => {
  e.preventDefault();
  const q = searchForm.querySelector("input").value.trim();
  location.href = "shop.html" + (q ? "?q=" + encodeURIComponent(q) : "");
});

const accountForm = $("#accountForm");
if (accountForm) accountForm.addEventListener("submit", e => {
  e.preventDefault();
  $("#accountOverlay").classList.remove("open");
  showToast("Welcome back, cutie — you’re signed in 🍒");
  accountForm.reset();
});

/* ── reviews carousel (home only) ── */
const track = $("#revTrack");
if (track) {
  const dotsWrap = $("#revDots");
  const cards = track.children.length;
  const perView = () => innerWidth > 1080 ? 3 : innerWidth > 820 ? 2 : 1;
  const pages = () => Math.ceil(cards / perView());
  function buildDots() {
    dotsWrap.innerHTML = "";
    for (let i = 0; i < pages(); i++) {
      const b = document.createElement("button");
      b.setAttribute("aria-label", `Go to reviews page ${i + 1}`);
      b.addEventListener("click", () => track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" }));
      dotsWrap.appendChild(b);
    }
    syncDots();
  }
  function syncDots() {
    const page = Math.round(track.scrollLeft / track.clientWidth);
    [...dotsWrap.children].forEach((d, i) => d.classList.toggle("on", i === page));
  }
  track.addEventListener("scroll", () => requestAnimationFrame(syncDots), { passive: true });
  addEventListener("resize", buildDots);
  buildDots();
  $("#revPrev").addEventListener("click", () => track.scrollBy({ left: -track.clientWidth, behavior: "smooth" }));
  $("#revNext").addEventListener("click", () => track.scrollBy({ left: track.clientWidth, behavior: "smooth" }));
}

/* ── products carousel (home only) ── */
const prow = $("#productRow");
if (prow && $("#prodPrev")) {
  $("#prodPrev").addEventListener("click", () => prow.scrollBy({ left: -prow.clientWidth, behavior: "smooth" }));
  $("#prodNext").addEventListener("click", () => prow.scrollBy({ left: prow.clientWidth, behavior: "smooth" }));
}

/* ── product card template ── */
function productCard(p) {
  return `<article class="product reveal">
    <div class="product-art">${p.tag ? `<span class="tag">${p.tag}</span>` : ""}
      <img src="${p.img}" alt="CRUSH ${p.name}" loading="lazy">
    </div>
    <h3>${p.name}</h3>
    <p>${p.desc}</p>
    <div class="stars" aria-label="Rated ${p.rating} out of 5"><i></i><i></i><i></i><i></i><i></i><span>(${p.rating})</span></div>
    <span class="price">${money(p.price)}</span>
    <button class="add-btn" data-name="${p.name}">add to bag</button>
  </article>`;
}

/* ── shop page ── */
const shopGrid = $("#shopGrid");
if (shopGrid) {
  const params = new URLSearchParams(location.search);
  let filter = params.get("filter") || (location.hash === "#best" ? "best" : "all");
  const q = (params.get("q") || "").toLowerCase();
  const chips = $$(".chip");
  const subs = { all: "the full juicy lineup", best: "our most-loved icons", new: "fresh drops, just landed", bundles: "sets & gifts to crush on" };
  function render() {
    let list = PRODUCTS.filter(p => filter === "all" || p.cats.includes(filter));
    if (q) list = list.filter(p => (p.name + " " + p.desc).toLowerCase().includes(q));
    shopGrid.innerHTML = list.length
      ? list.map(productCard).join("")
      : `<p class="no-results">No juicy matches found. Try “lip oil” 🍒</p>`;
    watchReveals(shopGrid);
    const sub = $("#shopSub");
    if (sub) sub.textContent = q ? `results for “${q}” — ${list.length} found` : subs[filter];
  }
  chips.forEach(ch => ch.addEventListener("click", () => {
    filter = ch.dataset.filter;
    chips.forEach(c => c.classList.toggle("on", c === ch));
    history.replaceState(null, "", "shop.html" + (filter === "all" ? "" : "?filter=" + filter));
    render();
  }));
  chips.forEach(c => c.classList.toggle("on", c.dataset.filter === filter));
  render();
}

/* ── cart page ── */
const cartList = $("#cartList");
if (cartList) {
  const byName = Object.fromEntries(PRODUCTS.map(p => [p.name, p]));
  function renderCart() {
    const cart = getCart();
    const entries = Object.entries(cart);
    const summary = $("#cartSummary");
    if (!entries.length) {
      cartList.innerHTML = `<p class="cart-empty">Your bag is feeling light 🍒<br><a href="shop.html">go find your crush →</a></p>`;
      summary.style.display = "none";
      return;
    }
    summary.style.display = "";
    let total = 0;
    cartList.innerHTML = entries.map(([name, qty]) => {
      const p = byName[name] || { price: 0, img: "images/product-juicy-cherry.jpg" };
      total += p.price * qty;
      return `<div class="cart-item">
        <img src="${p.img}" alt="${name}">
        <div class="ci-info"><strong>${name}</strong><span>${money(p.price)}</span></div>
        <div class="ci-qty">
          <button class="qty-btn" data-name="${name}" data-d="-1" aria-label="Decrease">−</button>
          <b>${qty}</b>
          <button class="qty-btn" data-name="${name}" data-d="1" aria-label="Increase">+</button>
        </div>
        <span class="ci-line">${money(p.price * qty)}</span>
        <button class="ci-remove" data-name="${name}" aria-label="Remove ${name}">×</button>
      </div>`;
    }).join("");
    $("#cartTotal").textContent = money(total);
  }
  cartList.addEventListener("click", e => {
    const qBtn = e.target.closest(".qty-btn");
    const rBtn = e.target.closest(".ci-remove");
    if (!qBtn && !rBtn) return;
    const cart = getCart();
    if (qBtn) {
      const n = qBtn.dataset.name;
      cart[n] = (cart[n] || 0) + Number(qBtn.dataset.d);
      if (cart[n] <= 0) delete cart[n];
    }
    if (rBtn) delete cart[rBtn.dataset.name];
    setCart(cart);
    renderCart();
  });
  $("#checkoutBtn").addEventListener("click", () => {
    setCart({});
    renderCart();
    showToast("Order placed! Your crush is on its way 🍒");
  });
  renderCart();
}
