# AIVENTORY X 🚀
**AI-Powered Realtime Inventory, POS Billing, & Predictive Analytics SaaS Ecosystem**

AIVENTORY X is a national-level hackathon-winning, production-ready, fully responsive SaaS ecosystem featuring a premium glassmorphism dark theme. Engineered with Next.js 16, TypeScript, Supabase, Tailwind CSS, Framer Motion, and Recharts, it delivers Apple-level aesthetics, realtime database sync, and advanced offline PWA capabilities.

---

## 🛠️ Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend Framework** | Next.js 16 (App Router, Turbopack optimized) |
| **Language** | TypeScript (Strict type-safety check) |
| **Styling Engine** | Tailwind CSS (Glassmorphism design tokens) |
| **State Management** | Zustand (Global Cart & System parameters) |
| **Database & Auth** | Supabase (PostgreSQL with Realtime channels & RLS) |
| **Visualizations** | Recharts (Responsive Area, Line, Bar, and Pie charts) |
| **Animations** | Framer Motion (Liquid smooth transitions & spring micro-animations) |
| **Notifications** | React Hot Toast (Realtime operator alerts) |
| **PWA Engine** | Workbox & `next-pwa` (Installable app manifest & service workers) |

---

## ✨ System Features

1. **Realtime Core Engine**: Complete Supabase subscription model dynamically syncing warehouse stocks and audit logs across multiple operators.
2. **Predictive AI Insights**: Continuous analysis of profit margins, threshold alerts, demand velocity, and pricing optimizing models.
3. **Point of Sale (POS) Billing**: Interactive cart manager, standard GST estimators, automated print flow, and dynamic UPI QR Code generator.
4. **Interactive Analytics Hub**: Recharts visualizations mapping monthly revenue trends vs operating cash expenses and capital distributions.
5. **Role-Based Profiles**: Integrated auth database tables to secure permissions for admin, manager, and staff members.
6. **Billion-Dollar UX**: Apple-grade glassmorphism blur layers, glowing gradient backdrops, and active-tab spring animations.

---

## 💾 Database Schema (`supabase_schema.sql`)

The database is built on **Supabase PostgreSQL** with automated trigger workflows:
- **`profiles`**: Multi-role settings (`admin` | `manager` | `staff`) for security boundaries.
- **`products`**: Unified product profiles with SKU tags, cost margin metrics, and stock constraints.
- **`inventory_logs`**: Shift audits logging additions, sales, damages, and manual restocks.
- **`orders`**: Transactional data storing order IDs, subtotals, calculated GST, and payment channels.
- **`notifications`**: Real-time push alert database feeds.

*Initialize the schema by pasting the content of `supabase_schema.sql` inside the Supabase SQL Editor.*

---

## ⚙️ Quick Start

### 1. Environment Configuration (`.env`)
Create a `.env` file at the root:

```ini
NEXT_PUBLIC_SUPABASE_URL=https://[YOUR-PROJECT-ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[YOUR-SUPABASE-ANON-KEY]
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 📁 Project Structure

```
AIVENTORY/
├── app/                  # Next.js App Router pages
├── components/           # Reusable Shell Components (Sidebar, Navbar)
├── hooks/                # Custom React Hooks (Realtime, POS, AI)
├── lib/                  # Utilities, Types, Zustand Store
├── public/               # PWA manifest & icons
├── tailwind.config.js    # Glassmorphism design tokens
├── vercel.json           # Vercel deployment config
└── supabase_schema.sql   # PostgreSQL schema
```

---

## 🚀 Deployment (Vercel)

1. Push to GitHub
2. Import repo at [vercel.com/new](https://vercel.com/new)
3. Set environment variables in Vercel dashboard
4. Deploy

---

## 🔒 Security & Optimization
- **Row Level Security (RLS)**: Enforced policy guidelines checking auth identities before permitting CRUD changes.
- **Service Workers**: Built-in cache controls ensuring robust offline availability.
- **Dynamic Imports**: Modular layouts to keep initial client packages lightweight.
