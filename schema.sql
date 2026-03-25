-- ================================================
-- Vicx_mart Artisan Bakery – SQLite Schema
-- ================================================

-- Products
CREATE TABLE IF NOT EXISTS products (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL,
  category    TEXT    NOT NULL CHECK(category IN ('cake','brownie','chocolate')),
  price       INTEGER NOT NULL,
  description TEXT,
  image_url   TEXT,
  badge       TEXT,
  active      INTEGER DEFAULT 1,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Orders (placed via WhatsApp or direct)
CREATE TABLE IF NOT EXISTS orders (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT,
  phone         TEXT,
  address       TEXT,
  items         TEXT NOT NULL,   -- JSON string of cart
  total         INTEGER NOT NULL,
  status        TEXT DEFAULT 'pending'
                CHECK(status IN ('pending','confirmed','delivered','cancelled')),
  notes         TEXT,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Contact / enquiry messages
CREATE TABLE IF NOT EXISTS contacts (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL,
  subject    TEXT,
  message    TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- App settings (key-value store)
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT
);

-- Default settings
INSERT OR IGNORE INTO settings VALUES ('business_name',     'Vicx_mart');
INSERT OR IGNORE INTO settings VALUES ('whatsapp',          '916383872311');
INSERT OR IGNORE INTO settings VALUES ('email',             'vickybala682@gmail.com');
INSERT OR IGNORE INTO settings VALUES ('address',           'Chennai, Tamil Nadu');
INSERT OR IGNORE INTO settings VALUES ('delivery_charge',   '50');
INSERT OR IGNORE INTO settings VALUES ('free_delivery_min', '500');
