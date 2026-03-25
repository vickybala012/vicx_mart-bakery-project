/* =====================================================
   Vicx_mart – Frontend App
   👉 Replace WHATSAPP_NUMBER with your +91 number
      e.g. "919876543210"
   ===================================================== */

const WHATSAPP_NUMBER = "916383872311"; // ← PUT YOUR NUMBER HERE
const FREE_DELIVERY_MIN = 500;
const DELIVERY_CHARGE = 50;

// ─── PRODUCT CATALOGUE ─────────────────────────────
// Replace img URLs with your own product photos
const PRODUCTS = [
  // ── CAKES ──
  {
    id: 1, category: "cake",
    name: "Chocolate Truffle Cake",
    desc: "Layers of rich dark chocolate sponge with silky ganache frosting.",
    price: 799, badge: "Bestseller",
    img: "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=500&q=80"
  },
  {
    id: 2, category: "cake",
    name: "Strawberry Dream Cake",
    desc: "Fluffy vanilla sponge layered with fresh strawberry cream.",
    price: 749, badge: null,
    img: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500&q=80"
  },
  {
    id: 3, category: "cake",
    name: "Red Velvet Royale",
    desc: "Classic red velvet with velvety cream cheese frosting, served chilled.",
    price: 849, badge: "New",
    img: "https://images.unsplash.com/photo-1586788680434-30d324b2d46f?w=500&q=80"
  },
  {
    id: 4, category: "cake",
    name: "Mango Mousse Cake",
    desc: "Light mousse layers with fresh Alphonso mango purée. Seasonal delight.",
    price: 899, badge: "Seasonal",
    img: "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=500&q=80"
  },
  // ── BROWNIES ──
  {
    id: 5, category: "brownie",
    name: "Classic Fudge Brownies",
    desc: "Dense, gooey dark chocolate brownies with a perfectly crinkled top.",
    price: 299, badge: "Bestseller",
    img: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&q=80"
  },
  {
    id: 6, category: "brownie",
    name: "Walnut Brownie Box",
    desc: "Chocolate brownies loaded with crunchy California walnuts. Box of 6.",
    price: 349, badge: null,
    img: "https://images.unsplash.com/photo-1570197522-03cf49bbffc8?w=500&q=80"
  },
  {
    id: 7, category: "brownie",
    name: "Oreo Cheesecake Brownie",
    desc: "Rich brownie base topped with a swirled Oreo cream cheese layer.",
    price: 399, badge: "Fan Fav",
    img: "https://images.unsplash.com/photo-1589881133595-a3c085cb731d?w=500&q=80"
  },
  // ── CHOCOLATES ──
  {
    id: 8, category: "chocolate",
    name: "Artisan Truffle Box",
    desc: "8 handmade truffles — dark, milk, white & hazelnut varieties.",
    price: 499, badge: "Gift Ready",
    img: "https://images.unsplash.com/photo-1548741487-18d363dc4469?w=500&q=80"
  },
  {
    id: 9, category: "chocolate",
    name: "Belgian Bark Slab",
    desc: "Hand-broken Belgian chocolate bark with dried fruit, nuts & sea salt.",
    price: 379, badge: null,
    img: "https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=500&q=80"
  },
  {
    id: 10, category: "chocolate",
    name: "Bon Bon Gift Box",
    desc: "12 premium filled chocolates — beautifully boxed, perfect for gifting.",
    price: 699, badge: "New",
    img: "https://images.unsplash.com/photo-1580461082020-13c24ce1b46b?w=500&q=80"
  }
];

// ─── STATE ──────────────────────────────────────────
let cart = JSON.parse(localStorage.getItem("vicxmart_cart") || "[]");
let activeFilter = "all";

// ─── INIT ────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  renderProducts("all");
  syncCartBadge();
  initNavScroll();
});

// ─── NAVBAR ─────────────────────────────────────────
function initNavScroll() {
  window.addEventListener("scroll", () => {
    document.getElementById("navbar").classList.toggle("scrolled", window.scrollY > 56);
  });
}
function toggleMenu() {
  document.getElementById("navLinks").classList.toggle("open");
}
function closeMenu() {
  document.getElementById("navLinks").classList.remove("open");
}

// ─── PRODUCTS ───────────────────────────────────────
function renderProducts(filter) {
  activeFilter = filter;
  const grid = document.getElementById("productsGrid");
  const list = filter === "all" ? PRODUCTS : PRODUCTS.filter(p => p.category === filter);

  if (list.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--text-soft);padding:40px">No items found.</p>`;
    return;
  }

  grid.innerHTML = list.map((p, i) => {
    const inCart = cart.find(c => c.id === p.id);
    return `
    <article class="product-card" style="animation:fadeUp .5s ${i * 0.06}s ease both">
      <div class="pc-img">
        <img src="${p.img}" alt="${p.name}" loading="lazy"/>
        ${p.badge ? `<span class="pc-badge">${p.badge}</span>` : ""}
        <button class="pc-fav" onclick="toggleFav(this)" aria-label="Favourite">♡</button>
      </div>
      <div class="pc-body">
        <p class="pc-cat">${p.category}</p>
        <h3 class="pc-name">${p.name}</h3>
        <p class="pc-desc">${p.desc}</p>
        <div class="pc-foot">
          <div class="pc-price">
            <strong>₹${p.price}</strong>
            <span>per item</span>
          </div>
          <button id="atc-${p.id}" class="add-to-cart ${inCart ? 'added' : ''}" onclick="addToCart(${p.id})">
            ${inCart ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg> Added` : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Add`}
          </button>
        </div>
      </div>
    </article>`;
  }).join("");
}

function filterProducts(cat, btn) {
  document.querySelectorAll(".cat-pill").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderProducts(cat);
}

function toggleFav(btn) {
  const active = btn.textContent === "♥";
  btn.textContent = active ? "♡" : "♥";
  btn.style.color = active ? "" : "#E74C3C";
}

// ─── CART ────────────────────────────────────────────
function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  const existing = cart.find(c => c.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id: p.id, name: p.name, price: p.price, img: p.img, qty: 1 });

  saveCart();
  syncCartBadge();
  showToast(`${p.name} added! 🛒`);

  const btn = document.getElementById(`atc-${id}`);
  if (btn) {
    btn.classList.add("added");
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg> Added`;
  }
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  saveCart();
  syncCartBadge();
  renderCartDrawer();
  renderProducts(activeFilter); // refresh button states
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else { saveCart(); syncCartBadge(); renderCartDrawer(); }
}

function clearCart() {
  cart = [];
  saveCart();
  syncCartBadge();
  renderCartDrawer();
  renderProducts(activeFilter);
}

function saveCart() {
  localStorage.setItem("vicxmart_cart", JSON.stringify(cart));
}

function syncCartBadge() {
  const total = cart.reduce((s, c) => s + c.qty, 0);
  document.getElementById("cartBadge").textContent = total;
}

// ─── CART DRAWER ─────────────────────────────────────
function toggleCart() {
  document.getElementById("cartDrawer").classList.toggle("open");
  document.getElementById("cartOverlay").classList.toggle("open");
  renderCartDrawer();
}

function renderCartDrawer() {
  const body   = document.getElementById("cartBody");
  const foot   = document.getElementById("cartFoot");
  const empty  = document.getElementById("cartEmptyState");
  const note   = document.getElementById("deliveryNote");

  if (cart.length === 0) {
    body.innerHTML = "";
    foot.style.display = "none";
    empty.style.display = "flex";
    return;
  }

  empty.style.display = "none";
  foot.style.display = "block";

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const delivery = subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_CHARGE;

  note.textContent = delivery === 0
    ? "✅ Free delivery applied!"
    : `Add ₹${FREE_DELIVERY_MIN - subtotal} more for free delivery`;

  document.getElementById("cartTotal").textContent = `₹${subtotal + delivery}`;

  body.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}"/>
      <div class="ci-info">
        <p class="ci-name">${item.name}</p>
        <p class="ci-price">₹${item.price} × ${item.qty} = <strong>₹${item.price * item.qty}</strong></p>
        <div class="ci-qty">
          <button class="qty-btn" onclick="changeQty(${item.id},-1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id},1)">+</button>
        </div>
      </div>
      <button class="ci-remove" onclick="removeFromCart(${item.id})" title="Remove">🗑</button>
    </div>`).join("");
}

// ─── WHATSAPP CHECKOUT ────────────────────────────────
function checkoutWA() {
  if (cart.length === 0) return;
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const delivery = subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_CHARGE;
  const total    = subtotal + delivery;

  let msg = `Hello Vicx_mart! 🎂\n\nI'd like to place an order:\n\n`;
  cart.forEach(item => {
    msg += `🔸 ${item.name} × ${item.qty} = ₹${item.price * item.qty}\n`;
  });
  msg += `\n──────────────────`;
  msg += `\nSubtotal:  ₹${subtotal}`;
  msg += `\nDelivery:  ${delivery === 0 ? "FREE 🎉" : `₹${delivery}`}`;
  msg += `\n*Total:    ₹${total}*`;
  msg += `\n──────────────────\nPlease confirm my order and share delivery details. Thank you!`;

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
}

// ─── CONTACT FORM ─────────────────────────────────────
function submitContact(e) {
  e.preventDefault();
  const name    = document.getElementById("cfName").value.trim();
  const phone   = document.getElementById("cfPhone").value.trim();
  const subject = document.getElementById("cfSubject").value.trim();
  const message = document.getElementById("cfMessage").value.trim();

  // Send to backend
  fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, phone, subject, message })
  }).catch(() => {});

  // Also open WhatsApp
  const msg = `Hi Vicx_mart! I'm ${name} (${phone}).\n\nSubject: ${subject || "General Enquiry"}\n\n${message}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");

  showToast("Message sent! We'll get back to you soon. 💬");
  document.getElementById("contactForm").reset();
}

// ─── TOAST ───────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 3000);
}
