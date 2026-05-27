const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'elitecommerce_secret_2024';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── In-Memory Data Store (MongoDB-ready schema) ───────────────────────────
const users = [];
const orders = [];

// ─── Products Catalog ────────────────────────────────────────────────────────
const products = [
  // For You / Featured
  { id: 1, name: "iPhone 15 Pro Max", price: 134900, originalPrice: 149900, category: "Mobiles", subcategory: "Flagship", brand: "Apple", rating: 4.8, reviews: 12453, image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&q=80", badge: "Best Seller", discount: 10, trending: true, featured: true },
  { id: 2, name: "Samsung Galaxy S24 Ultra", price: 129999, originalPrice: 144999, category: "Mobiles", subcategory: "Flagship", brand: "Samsung", rating: 4.7, reviews: 9821, image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&q=80", badge: "Trending", discount: 10, trending: true, featured: true },
  { id: 3, name: "Sony WH-1000XM5 Headphones", price: 24990, originalPrice: 34990, category: "Electronics", subcategory: "Audio", brand: "Sony", rating: 4.9, reviews: 8432, image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&q=80", badge: "Top Rated", discount: 29, trending: true, featured: true },
  { id: 4, name: "Nike Air Jordan 1 Retro", price: 12995, originalPrice: 15995, category: "Fashion", subcategory: "Footwear", brand: "Nike", rating: 4.6, reviews: 5621, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80", badge: "New", discount: 19, trending: true, featured: true },
  { id: 5, name: "MacBook Pro 16\" M3 Max", price: 249900, originalPrice: 269900, category: "Electronics", subcategory: "Laptops", brand: "Apple", rating: 4.9, reviews: 3241, image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&q=80", badge: "Premium", discount: 7, trending: false, featured: true },
  { id: 6, name: "Dyson V15 Detect Vacuum", price: 54900, originalPrice: 64900, category: "Appliances", subcategory: "Cleaning", brand: "Dyson", rating: 4.7, reviews: 2109, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80", badge: "Elite Pick", discount: 15, trending: false, featured: true },

  // Mobiles
  { id: 7, name: "OnePlus 12", price: 64999, originalPrice: 74999, category: "Mobiles", subcategory: "Flagship", brand: "OnePlus", rating: 4.6, reviews: 6543, image: "https://images.unsplash.com/photo-1607936854279-55e8a4c64888?w=400&q=80", badge: "Hot Deal", discount: 13, trending: true, featured: false },
  { id: 8, name: "Redmi Note 13 Pro", price: 24999, originalPrice: 29999, category: "Mobiles", subcategory: "Budget", brand: "Redmi", rating: 4.4, reviews: 15432, image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80", badge: "Budget King", discount: 17, trending: true, featured: false },
  { id: 9, name: "Google Pixel 8 Pro", price: 89999, originalPrice: 99999, category: "Mobiles", subcategory: "Flagship", brand: "Google", rating: 4.7, reviews: 4231, image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&q=80", badge: "Camera King", discount: 10, trending: false, featured: false },
  { id: 10, name: "Realme GT 5 Pro", price: 34999, originalPrice: 42999, category: "Mobiles", subcategory: "Mid-Range", brand: "Realme", rating: 4.3, reviews: 7821, image: "https://images.unsplash.com/photo-1589492477829-5e65395b66cc?w=400&q=80", badge: "Value Pick", discount: 19, trending: false, featured: false },
  { id: 11, name: "Poco X6 Pro", price: 26999, originalPrice: 32999, category: "Mobiles", subcategory: "Budget", brand: "Poco", rating: 4.2, reviews: 9100, image: "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=400&q=80", badge: "Performance Beast", discount: 18, trending: false, featured: false },
  { id: 12, name: "Vivo V30 Pro", price: 44999, originalPrice: 52999, category: "Mobiles", subcategory: "Mid-Range", brand: "Vivo", rating: 4.4, reviews: 3211, image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=400&q=80", badge: "Style Icon", discount: 15, trending: false, featured: false },

  // Fashion
  { id: 13, name: "Levi's 511 Slim Jeans", price: 3499, originalPrice: 4999, category: "Fashion", subcategory: "Clothing", brand: "Levi's", rating: 4.5, reviews: 21000, image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&q=80", badge: "Classic", discount: 30, trending: true, featured: false },
  { id: 14, name: "Adidas Ultraboost 23", price: 14999, originalPrice: 18999, category: "Fashion", subcategory: "Footwear", brand: "Adidas", rating: 4.7, reviews: 8765, image: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&q=80", badge: "Trending", discount: 21, trending: true, featured: false },
  { id: 15, name: "Zara Oversized Blazer", price: 5990, originalPrice: 8990, category: "Fashion", subcategory: "Clothing", brand: "Zara", rating: 4.3, reviews: 4532, image: "https://images.unsplash.com/photo-1594938298603-c8148c4b3a0e?w=400&q=80", badge: "Style", discount: 33, trending: false, featured: false },

  // Beauty
  { id: 16, name: "Charlotte Tilbury Pillow Talk", price: 3500, originalPrice: 4200, category: "Beauty", subcategory: "Lipstick", brand: "Charlotte Tilbury", rating: 4.8, reviews: 32100, image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&q=80", badge: "Viral", discount: 17, trending: true, featured: false },
  { id: 17, name: "SK-II Facial Treatment Essence", price: 12500, originalPrice: 15000, category: "Beauty", subcategory: "Skincare", brand: "SK-II", rating: 4.6, reviews: 7654, image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80", badge: "Luxury", discount: 17, trending: false, featured: false },
  { id: 18, name: "Dyson Airwrap Complete", price: 44900, originalPrice: 51900, category: "Beauty", subcategory: "Hair Care", brand: "Dyson", rating: 4.7, reviews: 9821, image: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=400&q=80", badge: "Premium", discount: 13, trending: true, featured: false },

  // Electronics
  { id: 19, name: "LG OLED C3 65\" TV", price: 189990, originalPrice: 229990, category: "Electronics", subcategory: "TV", brand: "LG", rating: 4.9, reviews: 5421, image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829e1?w=400&q=80", badge: "Best TV", discount: 17, trending: false, featured: false },
  { id: 20, name: "iPad Pro 12.9\" M2", price: 109900, originalPrice: 119900, category: "Electronics", subcategory: "Tablets", brand: "Apple", rating: 4.8, reviews: 6543, image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&q=80", badge: "Pro Choice", discount: 8, trending: true, featured: false },

  // Home
  { id: 21, name: "IKEA MALM Bed Frame King", price: 29999, originalPrice: 36999, category: "Furniture", subcategory: "Bedroom", brand: "IKEA", rating: 4.4, reviews: 12000, image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&q=80", badge: "Popular", discount: 19, trending: false, featured: false },
  { id: 22, name: "Philips Hue Smart Bulbs (4pk)", price: 5999, originalPrice: 7499, category: "Home", subcategory: "Smart Home", brand: "Philips", rating: 4.5, reviews: 8902, image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&q=80", badge: "Smart", discount: 20, trending: true, featured: false },

  // Sports
  { id: 23, name: "Garmin Forerunner 965", price: 64990, originalPrice: 74990, category: "Sports & Fitness", subcategory: "Smartwatch", brand: "Garmin", rating: 4.8, reviews: 3421, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80", badge: "Athlete's Choice", discount: 13, trending: true, featured: false },
  { id: 24, name: "Yoga Mat Premium 6mm", price: 1999, originalPrice: 2999, category: "Sports & Fitness", subcategory: "Yoga", brand: "Liforme", rating: 4.6, reviews: 11200, image: "https://images.unsplash.com/photo-1601925228886-7c2e92c1b54c?w=400&q=80", badge: "Top Pick", discount: 33, trending: false, featured: false },
];

// ─── Auth Middleware ─────────────────────────────────────────────────────────
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// ─── Auth Routes ─────────────────────────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
  if (users.find(u => u.email === email)) return res.status(400).json({ error: 'Email already exists' });
  const hash = await bcrypt.hash(password, 10);
  const user = { id: Date.now().toString(), name, email, password: hash, cart: [], wishlist: [], orders: [], createdAt: new Date() };
  users.push(user);
  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: 'User not found' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ error: 'Invalid password' });
  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// ─── Products Routes ──────────────────────────────────────────────────────────
app.get('/api/products', (req, res) => {
  const { category, subcategory, featured, trending, search } = req.query;
  let filtered = [...products];
  if (category) filtered = filtered.filter(p => p.category === category);
  if (subcategory) filtered = filtered.filter(p => p.subcategory === subcategory);
  if (featured === 'true') filtered = filtered.filter(p => p.featured);
  if (trending === 'true') filtered = filtered.filter(p => p.trending);
  if (search) filtered = filtered.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.brand.toLowerCase().includes(search.toLowerCase()));
  res.json(filtered);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// ─── Cart Routes ──────────────────────────────────────────────────────────────
app.get('/api/cart', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  res.json(user.cart);
});

app.post('/api/cart', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  const { productId, quantity = 1 } = req.body;
  const product = products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const existing = user.cart.find(i => i.productId === productId);
  if (existing) { existing.quantity += quantity; }
  else { user.cart.push({ productId, quantity, product }); }
  res.json(user.cart);
});

app.delete('/api/cart/:productId', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  user.cart = user.cart.filter(i => i.productId !== parseInt(req.params.productId));
  res.json(user.cart);
});

app.put('/api/cart/:productId', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  const item = user.cart.find(i => i.productId === parseInt(req.params.productId));
  if (item) item.quantity = req.body.quantity;
  res.json(user.cart);
});

// ─── Orders Routes ────────────────────────────────────────────────────────────
app.post('/api/orders', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  const { address, paymentMethod } = req.body;
  if (!user.cart.length) return res.status(400).json({ error: 'Cart is empty' });
  const order = {
    id: 'EC' + Date.now(),
    userId: user.id,
    items: [...user.cart],
    total: user.cart.reduce((sum, i) => sum + (i.product.price * i.quantity), 0),
    address, paymentMethod,
    status: 'Confirmed',
    createdAt: new Date()
  };
  orders.push(order);
  user.orders.push(order);
  user.cart = [];
  res.json(order);
});

app.get('/api/orders', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  res.json(user.orders);
});

// ─── Catch All → Serve Frontend ───────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 EliteCommerce Server running on http://localhost:${PORT}`);
});
