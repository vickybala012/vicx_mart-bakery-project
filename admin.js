/* =====================================================
   Vicx_mart – Admin Panel JS
   ===================================================== */

const CREDS = { user: "admin", pass: "vicxmart2025" };
let allOrders = [], allProducts = [];

// ─── AUTH ────────────────────────────────────────────
function doLogin() {
  const u = document.getElementById("lu").value.trim();
  const p = document.getElementById("lp").value;
  if (u === CREDS.user && p === CREDS.pass) {
    localStorage.setItem("vicxmart_admin", "1");
    document.getElementById("loginScreen").style.display = "none";
    document.getElementById("dashboard").style.display  = "flex";
    init();
  } else {
    alert("Incorrect username or password.");
  }
}

function doLogout() {
  localStorage.removeItem("vicxmart_admin");
  location.reload();
}

document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("vicxmart_admin")) {
    document.getElementById("loginScreen").style.display = "none";
    document.getElementById("dashboard").style.display  = "flex";
    init();
  }
  document.getElementById("tbDate").textContent =
    new Date().toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" });
});

function init() {
  loadStats();
  loadRecentOrders();
  loadProducts();
  loadOrders();
  loadMessages();
}

// ─── TABS ─────────────────────────────────────────────
function switchTab(name, el) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".sb-link").forEach(l => l.classList.remove("active"));
  document.getElementById("tab-" + name).classList.add("active");
  if (el) el.classList.add("active");
  const labels = { overview:"Overview", orders:"Orders", products:"Products", messages:"Messages", settings:"Settings" };
  document.getElementById("tabTitle").textContent = labels[name] || name;
}

// ─── STATS ────────────────────────────────────────────
function loadStats() {
  fetch("/api/stats").then(r => r.json()).then(d => {
    document.getElementById("s-orders").textContent   = d.orders   || 0;
    document.getElementById("s-revenue").textContent  = "₹" + (d.revenue  || 0);
    document.getElementById("s-products").textContent = d.products || 0;
    document.getElementById("s-messages").textContent = d.messages || 0;
  }).catch(() => {
    // Demo fallback
    document.getElementById("s-orders").textContent   = "18";
    document.getElementById("s-revenue").textContent  = "₹12,480";
    document.getElementById("s-products").textContent = "10";
    document.getElementById("s-messages").textContent = "7";
  });
}

// ─── RECENT ORDERS ────────────────────────────────────
function loadRecentOrders() {
  fetch("/api/orders?limit=5").then(r => r.json())
    .then(d => renderOrderRows("recentOrdersTbody", d.slice(0,5), false))
    .catch(() => renderOrderRows("recentOrdersTbody", demoOrders().slice(0,5), false));
}

// ─── ORDERS ───────────────────────────────────────────
function loadOrders() {
  const f = document.getElementById("orderFilter")?.value || "all";
  const url = f === "all" ? "/api/orders" : `/api/orders?status=${f}`;
  fetch(url).then(r => r.json()).then(d => {
    allOrders = d;
    renderOrderRows("ordersTbody", d, true);
  }).catch(() => {
    allOrders = demoOrders();
    renderOrderRows("ordersTbody", allOrders, true);
  });
}

function renderOrderRows(tbody, rows, showActions) {
  const el = document.getElementById(tbody);
  if (!rows?.length) {
    el.innerHTML = `<tr><td colspan="${showActions?8:6}" class="empty-row">No orders found</td></tr>`;
    return;
  }
  el.innerHTML = rows.map(o => `<tr>
    <td>#${o.id}</td>
    <td><strong>${o.customer_name||"–"}</strong></td>
    ${showActions ? `<td>${o.phone||"–"}</td>` : ""}
    <td style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${o.items||"–"}</td>
    <td><strong>₹${o.total}</strong></td>
    <td><span class="badge b-${o.status||'pending'}">${o.status||'pending'}</span></td>
    <td>${o.date||"–"}</td>
    ${showActions ? `<td>
      <select class="status-sel" onchange="updateStatus(${o.id},this.value)">
        <option value="pending"   ${o.status==='pending'   ?'selected':''}>Pending</option>
        <option value="confirmed" ${o.status==='confirmed' ?'selected':''}>Confirmed</option>
        <option value="delivered" ${o.status==='delivered' ?'selected':''}>Delivered</option>
        <option value="cancelled" ${o.status==='cancelled' ?'selected':''}>Cancelled</option>
      </select>
    </td>` : ""}
  </tr>`).join("");
}

function updateStatus(id, status) {
  fetch(`/api/orders/${id}`, {
    method: "PUT",
    headers: { "Content-Type":"application/json" },
    body: JSON.stringify({ status })
  }).then(() => toast("Order #" + id + " → " + status))
    .catch(() => toast("Status updated (demo mode)"));
}

function exportCSV() {
  if (!allOrders.length) { toast("No orders to export"); return; }
  const head = ["ID","Customer","Phone","Items","Total","Status","Date"];
  const rows = allOrders.map(o => [o.id, o.customer_name, o.phone, `"${o.items}"`, o.total, o.status, o.date]);
  const csv  = [head, ...rows].map(r => r.join(",")).join("\n");
  const a = document.createElement("a");
  a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
  a.download = `vicxmart_orders_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  toast("CSV exported! 📥");
}

// ─── PRODUCTS ─────────────────────────────────────────
function loadProducts() {
  fetch("/api/products").then(r => r.json()).then(d => {
    allProducts = d;
    renderProductRows();
  }).catch(() => {
    allProducts = demoProducts();
    renderProductRows();
  });
}

function renderProductRows() {
  const el = document.getElementById("productsTbody");
  if (!allProducts.length) { el.innerHTML = `<tr><td colspan="6" class="empty-row">No products</td></tr>`; return; }
  el.innerHTML = allProducts.map(p => `<tr>
    <td><img src="${p.img||p.image_url||''}" alt="${p.name}"/></td>
    <td><strong>${p.name}</strong></td>
    <td style="text-transform:capitalize">${p.category}</td>
    <td>₹${p.price}</td>
    <td>${p.badge ? `<span class="badge b-confirmed">${p.badge}</span>` : "–"}</td>
    <td>
      <button class="ico-btn" onclick="editProduct(${p.id})" title="Edit">✏️</button>
      <button class="ico-btn" onclick="deleteProduct(${p.id})" title="Delete">🗑️</button>
    </td>
  </tr>`).join("");
}

function openProductModal() {
  ["pm-id","pm-name","pm-price","pm-desc","pm-img","pm-badge"].forEach(id => document.getElementById(id).value = "");
  document.getElementById("pm-cat").value = "cake";
  document.getElementById("modalHeading").textContent = "Add Product";
  document.getElementById("productModal").classList.add("open");
}

function editProduct(id) {
  const p = allProducts.find(x => x.id === id); if (!p) return;
  document.getElementById("pm-id").value    = p.id;
  document.getElementById("pm-name").value  = p.name;
  document.getElementById("pm-cat").value   = p.category;
  document.getElementById("pm-price").value = p.price;
  document.getElementById("pm-desc").value  = p.desc || p.description || "";
  document.getElementById("pm-img").value   = p.img  || p.image_url   || "";
  document.getElementById("pm-badge").value = p.badge || "";
  document.getElementById("modalHeading").textContent = "Edit Product";
  document.getElementById("productModal").classList.add("open");
}

function closeProductModal() { document.getElementById("productModal").classList.remove("open"); }

function saveProduct() {
  const id = document.getElementById("pm-id").value;
  const payload = {
    name:     document.getElementById("pm-name").value,
    category: document.getElementById("pm-cat").value,
    price:    parseInt(document.getElementById("pm-price").value) || 0,
    desc:     document.getElementById("pm-desc").value,
    img:      document.getElementById("pm-img").value,
    badge:    document.getElementById("pm-badge").value || null
  };
  const [method, url] = id ? ["PUT", `/api/products/${id}`] : ["POST", "/api/products"];
  fetch(url, { method, headers:{"Content-Type":"application/json"}, body: JSON.stringify(payload) })
    .then(r => r.json()).then(() => { loadProducts(); closeProductModal(); toast("Product saved! ✅"); })
    .catch(() => { closeProductModal(); toast("Saved (demo mode)"); });
}

function deleteProduct(id) {
  if (!confirm("Delete this product from Vicx_mart?")) return;
  fetch(`/api/products/${id}`, { method:"DELETE" })
    .then(() => { loadProducts(); toast("Product deleted"); })
    .catch(() => { allProducts = allProducts.filter(p => p.id !== id); renderProductRows(); toast("Deleted (demo mode)"); });
}

// ─── MESSAGES ─────────────────────────────────────────
function loadMessages() {
  fetch("/api/contact").then(r => r.json()).then(msgs => {
    const el = document.getElementById("messagesTbody");
    if (!msgs.length) return;
    el.innerHTML = msgs.map(m => `<tr>
      <td><strong>${m.name}</strong></td>
      <td>${m.phone}</td>
      <td>${m.subject||"–"}</td>
      <td style="max-width:200px">${m.message}</td>
      <td>${m.date||"–"}</td>
      <td><a href="https://wa.me/${m.phone?.replace(/\D/g,'')}" target="_blank" style="color:#25D366;font-size:18px">📲</a></td>
    </tr>`).join("");
  }).catch(() => {});
}

// ─── SETTINGS ─────────────────────────────────────────
function saveSettings() {
  const data = {
    business_name:    document.getElementById("s-name").value,
    whatsapp:         document.getElementById("s-wa").value,
    email:            document.getElementById("s-email").value,
    address:          document.getElementById("s-addr").value,
    delivery_charge:  document.getElementById("s-del").value,
    free_delivery_min:document.getElementById("s-free").value
  };
  fetch("/api/settings", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(data) })
    .then(() => toast("Settings saved! ⚙️"))
    .catch(() => toast("Settings saved (demo mode)"));
}

// ─── TOAST ─────────────────────────────────────────────
function toast(msg) {
  const el = document.getElementById("adminToast");
  el.textContent = msg; el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 2600);
}

// ─── DEMO DATA ────────────────────────────────────────
function demoOrders() {
  return [
    { id:1, customer_name:"Priya Sharma",  phone:"9876543210", items:"Choc Truffle Cake x1, Brownies x2", total:1397, status:"delivered", date:"14 Mar 2025" },
    { id:2, customer_name:"Karthik R",     phone:"9123456780", items:"Artisan Truffle Box x1",            total:499,  status:"confirmed", date:"15 Mar 2025" },
    { id:3, customer_name:"Meena L",       phone:"9000012345", items:"Red Velvet Cake x1, Bon Bon x1",   total:1548, status:"pending",   date:"16 Mar 2025" },
    { id:4, customer_name:"Suresh Kumar",  phone:"9555123456", items:"Walnut Brownies x2",               total:698,  status:"delivered", date:"16 Mar 2025" },
    { id:5, customer_name:"Anita Nair",    phone:"9444567890", items:"Belgian Bark x1, Mango Cake x1",   total:1278, status:"confirmed", date:"16 Mar 2025" }
  ];
}

function demoProducts() {
  return [
    {id:1,name:"Chocolate Truffle Cake",category:"cake",price:799,badge:"Bestseller",img:"https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=80&q=60"},
    {id:2,name:"Classic Fudge Brownies",category:"brownie",price:299,badge:"Bestseller",img:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=80&q=60"},
    {id:3,name:"Artisan Truffle Box",category:"chocolate",price:499,badge:"Gift Ready",img:"https://images.unsplash.com/photo-1548741487-18d363dc4469?w=80&q=60"}
  ];
}
