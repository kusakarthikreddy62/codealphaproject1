# ⚜️ EliteCommerce — Full-Stack E-Commerce Platform

A professional, high-end E-Commerce store built with HTML/CSS/JS, Express.js, and MongoDB-ready architecture.

## 🎨 Design Features
- **Theme**: Royal Maroon × Deep Navy Blue
- **Glassmorphism** UI with backdrop blur effects
- **Poppins** font throughout
- Smooth CSS animations & hover scaling
- Auto-sliding Hero Banner (4 slides)
- Fully responsive (mobile & desktop)

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- npm

### Install & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start
# OR for development with hot reload:
npm run dev   # requires nodemon: npm i -g nodemon

# 3. Open browser
http://localhost:3000
```

## 📂 Project Structure

```
elitecommerce/
├── server.js              # Express.js backend (API + static serving)
├── package.json
├── .env                   # Environment variables
└── public/
    ├── index.html         # Full single-page app
    ├── css/
    │   └── style.css      # Complete styling (Glassmorphism + animations)
    └── js/
        └── app.js         # All frontend logic
```

## 🛒 Features

### Authentication
- Register / Login with JWT tokens
- Persistent sessions via localStorage
- Secure bcrypt password hashing

### Store
- **14 Categories**: For You, Fashion, Mobiles, Beauty, Electronics, Home, Appliances, Toys, Babies, Food & Health, Auto Accessories, Sports & Fitness, Books & Media, Furniture
- **"For You" section**: Featured + Trending products
- **Mobiles category**: Subcategory filtering (All / Flagship / Mid-Range / Budget)
- **Hero Slider**: Auto-cycling 4-slide banner
- **Search**: Real-time product search by name/brand
- **Product Detail Modal**: Full product info overlay

### Cart & Orders
- Add/Remove items
- Quantity adjustment
- Live cart counter badge
- Checkout flow with address & payment method
- Order history in profile panel

## 🔧 MongoDB Integration

The backend uses in-memory storage by default. To connect MongoDB:

```bash
npm install mongoose
```

Then update `server.js`:

```javascript
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/elitecommerce');
```

## 🌟 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3 (Glassmorphism), Vanilla JS |
| Backend | Node.js + Express.js |
| Auth | JWT + bcryptjs |
| Database | In-memory (MongoDB-ready) |
| Fonts | Google Fonts — Poppins |

---
Built with 💜 — EliteCommerce 2024
