-- LuxeCart e-commerce database schema (PostgreSQL 14+).
-- Apply to an empty database: cd functions && npm run db:setup

-- ============================================================
-- EXTENSIONS
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE user_role AS ENUM ('customer', 'admin');
CREATE TYPE order_status AS ENUM ('pending', 'processing', 'shipped', 'delivered', 'cancelled');

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name    VARCHAR(100) NOT NULL,
  last_name     VARCHAR(100) NOT NULL,
  role          user_role NOT NULL DEFAULT 'customer',
  phone         VARCHAR(30),
  address_line1 VARCHAR(255),
  address_line2 VARCHAR(255),
  city          VARCHAR(100),
  state         VARCHAR(100),
  zip_code      VARCHAR(20),
  country       VARCHAR(100) DEFAULT 'US',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE categories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(100) UNIQUE NOT NULL,
  slug        VARCHAR(120) UNIQUE NOT NULL,
  description TEXT,
  image_url   TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- PRODUCTS
-- ============================================================
CREATE TABLE products (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(255) NOT NULL,
  slug          VARCHAR(300) UNIQUE NOT NULL,
  description   TEXT NOT NULL,
  price         NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  compare_price NUMERIC(10, 2) CHECK (compare_price IS NULL OR compare_price >= 0),
  stock         INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  category_id   UUID REFERENCES categories(id) ON DELETE SET NULL,
  image_url     TEXT,
  images        JSONB DEFAULT '[]'::jsonb,
  featured      BOOLEAN NOT NULL DEFAULT false,
  active        BOOLEAN NOT NULL DEFAULT true,
  rating        NUMERIC(3, 2) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  review_count  INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_featured ON products(featured) WHERE featured = true;
CREATE INDEX idx_products_active ON products(active) WHERE active = true;
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_products_name_trgm ON products USING gin (name gin_trgm_ops);

-- ============================================================
-- CART ITEMS (persisted cart, linked to user)
-- ============================================================
CREATE TABLE cart_items (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity   INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

CREATE INDEX idx_cart_items_user ON cart_items(user_id);

-- ============================================================
-- ORDERS
-- ============================================================
CREATE TABLE orders (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status          order_status NOT NULL DEFAULT 'pending',
  total           NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
  subtotal        NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
  tax             NUMERIC(10, 2) NOT NULL DEFAULT 0,
  shipping_cost   NUMERIC(10, 2) NOT NULL DEFAULT 0,
  shipping_name   VARCHAR(200) NOT NULL,
  shipping_email  VARCHAR(255) NOT NULL,
  shipping_phone  VARCHAR(30),
  shipping_line1  VARCHAR(255) NOT NULL,
  shipping_line2  VARCHAR(255),
  shipping_city   VARCHAR(100) NOT NULL,
  shipping_state  VARCHAR(100) NOT NULL,
  shipping_zip    VARCHAR(20) NOT NULL,
  shipping_country VARCHAR(100) NOT NULL DEFAULT 'US',
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);

-- ============================================================
-- ORDER ITEMS
-- ============================================================
CREATE TABLE order_items (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id   UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  name       VARCHAR(255) NOT NULL,
  price      NUMERIC(10, 2) NOT NULL,
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  image_url  TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_order_items_order ON order_items(order_id);

-- ============================================================
-- STORED PROCEDURES / TRIGGERS
-- ============================================================

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_cart_items_updated_at
  BEFORE UPDATE ON cart_items FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- SEED DATA: Categories
-- ============================================================
INSERT INTO categories (name, slug, description, sort_order) VALUES
  ('Electronics', 'electronics', 'Phones, laptops, audio, and accessories', 1),
  ('Clothing', 'clothing', 'Apparel, shoes, and accessories', 2),
  ('Home & Garden', 'home-garden', 'Furniture, decor, and outdoor', 3),
  ('Sports', 'sports', 'Fitness, outdoor, and recreation', 4),
  ('Books', 'books', 'Fiction, non-fiction, and educational', 5);

-- ============================================================
-- SEED DATA: Products
-- ============================================================
INSERT INTO products (name, slug, description, price, compare_price, stock, category_id, image_url, featured, rating, review_count) VALUES
  (
    'Wireless Noise-Cancelling Headphones',
    'wireless-noise-cancelling-headphones',
    'Premium over-ear wireless headphones with active noise cancellation, 30-hour battery life, and ultra-comfortable memory foam ear cushions.',
    249.99, 349.99, 50,
    (SELECT id FROM categories WHERE slug = 'electronics'),
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
    true, 4.7, 128
  ),
  (
    'Slim Fit Merino Wool Sweater',
    'slim-fit-merino-wool-sweater',
    'Luxuriously soft 100% merino wool crew neck sweater. Temperature regulating, breathable, and machine washable.',
    89.99, 119.99, 120,
    (SELECT id FROM categories WHERE slug = 'clothing'),
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600',
    true, 4.5, 64
  ),
  (
    'Ceramic Pour-Over Coffee Set',
    'ceramic-pour-over-coffee-set',
    'Handcrafted ceramic pour-over dripper with matching 600ml carafe and 4 reusable filters. Elevate your morning ritual.',
    44.99, null, 80,
    (SELECT id FROM categories WHERE slug = 'home-garden'),
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600',
    true, 4.9, 41
  ),
  (
    'Ultra-Light Running Shoes',
    'ultra-light-running-shoes',
    'Engineered mesh upper with responsive foam cushioning. At only 198g, these are our lightest running shoes yet.',
    129.99, 159.99, 200,
    (SELECT id FROM categories WHERE slug = 'sports'),
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
    true, 4.3, 215
  ),
  (
    'USB-C Universal Dock',
    'usb-c-universal-dock',
    'Single-cable docking station with dual 4K HDMI, 100W pass-through charging, 3 USB-A, SD card reader, and gigabit ethernet.',
    79.99, 99.99, 65,
    (SELECT id FROM categories WHERE slug = 'electronics'),
    'https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=600',
    false, 4.6, 89
  ),
  (
    'Linen Blend Blazer',
    'linen-blend-blazer',
    'Tailored unstructured blazer in a breathable linen-cotton blend. Notch lapel, patch pockets, and natural stretch.',
    159.99, 199.99, 45,
    (SELECT id FROM categories WHERE slug = 'clothing'),
    'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=600',
    false, 4.4, 37
  ),
  (
    'Smart LED Floor Lamp',
    'smart-led-floor-lamp',
    'Voice-controlled floor lamp with 16M colors, tunable white, and sunset timer. Works with Alexa, Google Home, and Apple HomeKit.',
    119.99, null, 35,
    (SELECT id FROM categories WHERE slug = 'home-garden'),
    'https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=600',
    false, 4.8, 53
  ),
  (
    'Yoga Mat Premium 6mm',
    'yoga-mat-premium-6mm',
    'Non-slip natural rubber yoga mat with alignment lines. Eco-friendly, odorless, and comes with a carrying strap.',
    68.99, 84.99, 150,
    (SELECT id FROM categories WHERE slug = 'sports'),
    'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600',
    false, 4.6, 92
  ),
  (
    'Classic Novels Box Set',
    'classic-novels-box-set',
    'Ten timeless novels in cloth-bound hardcover editions with ribbon bookmarks. A ready-made shelf for any home library.',
    59.99, 79.99, 40,
    (SELECT id FROM categories WHERE slug = 'books'),
    'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600',
    false, 0, 0
  ),
  (
    'Nature Poetry Collection',
    'nature-poetry-collection',
    'An illustrated anthology of poems about forests, seasons and the sea. Printed on recycled cream paper.',
    18.99, null, 90,
    (SELECT id FROM categories WHERE slug = 'books'),
    'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=600',
    false, 0, 0
  ),
  (
    'Mystery Stories Hardcover',
    'mystery-stories-hardcover',
    'Twelve short detective stories for long evenings. Hardcover, 384 pages, with a sewn binding that lies flat.',
    24.99, 32.99, 70,
    (SELECT id FROM categories WHERE slug = 'books'),
    'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600',
    false, 0, 0
  ),
  (
    'World History Hardcover',
    'world-history-hardcover',
    'From the first cities to the digital age in 560 pages, with maps, timelines and a detailed index.',
    34.99, null, 55,
    (SELECT id FROM categories WHERE slug = 'books'),
    'https://images.unsplash.com/photo-1589998059171-988d887df646?w=600',
    false, 0, 0
  ),
  (
    'Scented Soy Candle',
    'scented-soy-candle',
    'Hand-poured soy wax candle in a glass jar with notes of cedar, vanilla and sandalwood. Burns for up to 45 hours.',
    19.99, 26.99, 110,
    (SELECT id FROM categories WHERE slug = 'home-garden'),
    'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600',
    false, 0, 0
  ),
  (
    'Succulent in Ceramic Pot',
    'succulent-in-ceramic-pot',
    'Easy-care haworthia in a mint ceramic pot. Needs a bright windowsill and a little water twice a month.',
    24.99, null, 60,
    (SELECT id FROM categories WHERE slug = 'home-garden'),
    'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600',
    false, 0, 0
  ),
  (
    'Minimalist Smart Watch',
    'minimalist-smart-watch',
    'Slim smart watch with a round display, heart-rate and sleep tracking, and a soft silicone strap. Up to 7 days on one charge.',
    179.99, 219.99, 75,
    (SELECT id FROM categories WHERE slug = 'electronics'),
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
    false, 0, 0
  ),
  (
    'Wireless Comfort Mouse',
    'wireless-comfort-mouse',
    'Quiet wireless mouse shaped for a relaxed grip. Precise optical sensor and up to 12 months on a single battery.',
    34.99, null, 140,
    (SELECT id FROM categories WHERE slug = 'electronics'),
    'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600',
    false, 0, 0
  ),
  (
    'Lightweight Bomber Jacket',
    'lightweight-bomber-jacket',
    'Water-resistant bomber jacket in warm terracotta with ribbed cuffs, a full zip and two side pockets.',
    119.99, 149.99, 60,
    (SELECT id FROM categories WHERE slug = 'clothing'),
    'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600',
    false, 0, 0
  ),
  (
    'Heavyweight Cotton Hoodie',
    'heavyweight-cotton-hoodie',
    'Soft fleece-lined hoodie in heather grey. Heavy organic cotton, a double-lined hood and a relaxed fit.',
    64.99, null, 130,
    (SELECT id FROM categories WHERE slug = 'clothing'),
    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600',
    false, 0, 0
  ),
  (
    'Insulated Steel Water Bottle',
    'insulated-steel-water-bottle',
    'Double-wall 500ml bottle that keeps drinks cold for 24 hours and hot for 12. Leakproof cap, BPA-free.',
    29.99, null, 180,
    (SELECT id FROM categories WHERE slug = 'sports'),
    'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600',
    false, 0, 0
  ),
  (
    'Rubber Hex Dumbbells 2 x 5 kg',
    'rubber-hex-dumbbells-2x5kg',
    'A pair of 5 kg dumbbells with textured steel grips. The rubber hex heads do not roll and are gentle on the floor.',
    54.99, 69.99, 85,
    (SELECT id FROM categories WHERE slug = 'sports'),
    'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=600',
    false, 0, 0
  );

-- ============================================================
-- ROW LEVEL SECURITY
-- The API connects as the table owner, which bypasses RLS. Enabling it with no
-- policies blocks everyone else (e.g. Supabase's public Data API / anon key).
-- ============================================================
ALTER TABLE users       ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories  ENABLE ROW LEVEL SECURITY;
ALTER TABLE products    ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items  ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders      ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
