/**
 * =====================================================
 * Vicx_mart Artisan Bakery – Express Backend
 * =====================================================
 * Install:  npm install
 * Run:      npm start
 * Dev:      npm run dev
 * =====================================================
 */

const express    = require("express");
const cors       = require("cors");
const bodyParser = require("body-parser");
const path       = require("path");
const Database   = require("better-sqlite3");

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Database Setup ──────────────────────────────────
const db = new Database(path.join(__dirname, "vicxmart.db"));
db.pragma("journal_mode = WAL"); // better concurrent performance

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    category    TEXT    NOT NULL,
    price       INTEGER NOT NULL,
    description TEXT,
    image_url   TEXT,
    badge       TEXT,
    active      INTEGER DEFAULT 1,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name   TEXT,
    phone           TEXT,
    address         TEXT,
    items           TEXT    NOT NULL,
    total           INTEGER NOT NULL,
    status          TEXT    DEFAULT 'pending',
    notes           TEXT,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS contacts (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    phone      TEXT NOT NULL,
    subject    TEXT,
    message    TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT
  );
`);

// ── Seed default settings ────────────────────────────
const defaultSettings = {
  business_name:     "Vicx_mart",
  whatsapp:          "916383872311",
  email:             "vickybala682@gmail.com",
  address:           "Chennai, Tamil Nadu",
  delivery_charge:   "50",
  free_delivery_min: "500"
};
const insertSetting = db.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES (?,?)");
for (const [k, v] of Object.entries(defaultSettings)) insertSetting.run(k, v);

// ── Seed sample products ─────────────────────────────
if (db.prepare("SELECT COUNT(*) AS c FROM products").get().c === 0) {
  const ins = db.prepare("INSERT INTO products (name,category,price,description,image_url,badge) VALUES (?,?,?,?,?,?)");
  [
    ["Chocolate Truffle Cake","cake",799,"Rich dark chocolate layers with silky ganache frosting.","https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=500&q=80","Bestseller"],
    ["Strawberry Dream Cake","cake",749,"Fluffy vanilla sponge with fresh strawberry cream.","https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500&q=80",null],
    ["Red Velvet Royale","cake",849,"Classic red velvet with velvety cream cheese frosting.","https://images.unsplash.com/photo-1586788680434-30d324b2d46f?w=500&q=80","New"],
    ["Mango Mousse Cake","cake",899,"Light mousse with fresh Alphonso mango purée.","https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=500&q=80","Seasonal"],
    ["Classic Fudge Brownies","brownie",299,"Dense, gooey dark chocolate brownies.","https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&q=80","Bestseller"],
    ["Walnut Brownie Box","brownie",349,"Chocolate brownies loaded with California walnuts.","https://images.unsplash.com/photo-1570197522-03cf49bbffc8?w=500&q=80",null],
    ["Oreo Cheesecake Brownie","brownie",399,"Brownie base with Oreo cream cheese swirl.","https://images.unsplash.com/photo-1589881133595-a3c085cb731d?w=500&q=80","Fan Fav"],
    ["Artisan Truffle Box","chocolate",499,"8 handmade truffles in assorted flavours.","https://images.unsplash.com/photo-1548741487-18d363dc4469?w=500&q=80","Gift Ready"],
    ["Belgian Bark Slab","chocolate",379,"Belgian chocolate bark with nuts & sea salt.","https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=500&q=80",null],
    ["Bon Bon Gift Box","chocolate",699,"12 premium filled chocolates, beautifully boxed.","https://images.unsplash.com/photo-1580461082020-13c24ce1b46b?w=500&q=80","New"]
  ].forEach(row => ins.run(...row));
  console.log("✅ Sample products seeded");
}

// ── Middleware ───────────────────────────────────────
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "../frontend")));
app.use("/admin", express.static(path.join(__dirname, "../admin")));

// ────────────────────────────────────────────────────
// PRODUCTS API
// ────────────────────────────────────────────────────
app.get("/api/products", (req, res) => {
  const { category } = req.query;
  const rows = category
    ? db.prepare("SELECT * FROM products WHERE active=1 AND category=? ORDER BY id").all(category)
    : db.prepare("SELECT * FROM products WHERE active=1 ORDER BY id").all();
  res.json(rows.map(p => ({
    id: p.id, name: p.name, category: p.category, price: p.price,
    desc: p.description, img: p.image_url, badge: p.badge
  })));
});

app.post("/api/products", (req, res) => {
  const { name, category, price, desc, img, badge } = req.body;
  const r = db.prepare(
    "INSERT INTO products (name,category,price,description,image_url,badge) VALUES (?,?,?,?,?,?)"
  ).run(name, category, price, desc || null, img || null, badge || null);
  res.json({ id: r.lastInsertRowid, message: "Product created" });
});

app.put("/api/products/:id", (req, res) => {
  const { name, category, price, desc, img, badge } = req.body;
  db.prepare(
    "UPDATE products SET name=?,category=?,price=?,description=?,image_url=?,badge=? WHERE id=?"
  ).run(name, category, price, desc || null, img || null, badge || null, req.params.id);
  res.json({ message: "Product updated" });
});

app.delete("/api/products/:id", (req, res) => {
  db.prepare("UPDATE products SET active=0 WHERE id=?").run(req.params.id);
  res.json({ message: "Product archived" });
});

// ────────────────────────────────────────────────────
// ORDERS API
// ────────────────────────────────────────────────────
app.get("/api/orders", (req, res) => {
  const { status, limit } = req.query;
  let q = "SELECT * FROM orders";
  const params = [];
  if (status && status !== "all") { q += " WHERE status=?"; params.push(status); }
  q += " ORDER BY created_at DESC";
  if (limit) { q += " LIMIT ?"; params.push(parseInt(limit)); }
  const rows = db.prepare(q).all(...params);
  res.json(rows.map(o => ({
    id: o.id, customer_name: o.customer_name, phone: o.phone,
    items: o.items, total: o.total, status: o.status,
    date: new Date(o.created_at).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })
  })));
});

app.post("/api/orders", (req, res) => {
  const { customer_name, phone, address, items, total, notes } = req.body;
  const r = db.prepare(
    "INSERT INTO orders (customer_name,phone,address,items,total,notes) VALUES (?,?,?,?,?,?)"
  ).run(customer_name || "WhatsApp Customer", phone || "", address || "", JSON.stringify(items), total, notes || null);
  res.json({ id: r.lastInsertRowid, message: "Order placed" });
});

app.put("/api/orders/:id", (req, res) => {
  const { status } = req.body;
  db.prepare("UPDATE orders SET status=? WHERE id=?").run(status, req.params.id);
  res.json({ message: "Order status updated" });
});

// ────────────────────────────────────────────────────
// CONTACT API
// ────────────────────────────────────────────────────
app.post("/api/contact", (req, res) => {
  const { name, phone, subject, message } = req.body;
  db.prepare("INSERT INTO contacts (name,phone,subject,message) VALUES (?,?,?,?)")
    .run(name, phone, subject || null, message);
  res.json({ message: "Saved" });
});

app.get("/api/contact", (req, res) => {
  const rows = db.prepare("SELECT * FROM contacts ORDER BY created_at DESC").all();
  res.json(rows.map(c => ({
    id: c.id, name: c.name, phone: c.phone,
    subject: c.subject, message: c.message,
    date: new Date(c.created_at).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })
  })));
});

// ────────────────────────────────────────────────────
// STATS API
// ────────────────────────────────────────────────────
app.get("/api/stats", (req, res) => {
  const orders   = db.prepare("SELECT COUNT(*) AS c FROM orders").get().c;
  const revenue  = db.prepare("SELECT SUM(total) AS s FROM orders WHERE status='delivered'").get().s || 0;
  const messages = db.prepare("SELECT COUNT(*) AS c FROM contacts").get().c;
  const products = db.prepare("SELECT COUNT(*) AS c FROM products WHERE active=1").get().c;
  res.json({ orders, revenue, messages, products });
});

// ────────────────────────────────────────────────────
// SETTINGS API
// ────────────────────────────────────────────────────
app.get("/api/settings", (req, res) => {
  const rows = db.prepare("SELECT * FROM settings").all();
  const out = {};
  rows.forEach(r => out[r.key] = r.value);
  res.json(out);
});

app.post("/api/settings", (req, res) => {
  const upsert = db.prepare("INSERT OR REPLACE INTO settings (key,value) VALUES (?,?)");
  for (const [k, v] of Object.entries(req.body)) upsert.run(k, String(v));
  res.json({ message: "Settings saved" });
});

// ── Fallback → serve frontend ────────────────────────
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// ── Start ────────────────────────────────────────────
app.listen(PORT, () => {
  console.log("\n🎂 ═══════════════════════════════════════");
  console.log(`   Vicx_mart Bakery Server started!`);
  console.log(`   🌐 Website:  http://localhost:${PORT}`);
  console.log(`   📊 Admin:    http://localhost:${PORT}/admin`);
  console.log(`   🔑 Login:    admin / vicxmart2025`);
  console.log("🎂 ═══════════════════════════════════════\n");
});
