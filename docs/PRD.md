# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## Project Title

**AIVENTORY – AI Powered Inventory Management & Billing System Using SQL**

---

## 1. Project Overview

AIVENTORY is a complete Inventory Management and Billing System designed to help shops and businesses manage products, stock, customers, and billing operations efficiently.

**Technology stack:**

- SQL Database (Supabase / PostgreSQL)
- Python Flask Backend
- HTML/CSS/JavaScript Frontend
- AI/ML Features (scikit-learn)

**Capabilities:**

- Manage inventory
- Generate bills with tax
- Track stock and orders
- Analyze sales using AI

---

## 2. Problem Statement

Many small businesses manage inventory manually, causing:

- Stock errors
- Billing mistakes
- Data redundancy
- Slow record management
- Lack of sales analysis

AIVENTORY solves these problems using a centralized **SQL-based** system.

---

## 3. Objectives

| Objective | Status in build |
|-----------|-----------------|
| SQL-based inventory system | Supabase PostgreSQL with 4 tables |
| CRUD operations | Products API + UI |
| Manage products and orders | `products`, `orders`, `order_items` |
| Generate bills automatically | `/billing` with tax + QR |
| Reduce manual work | Dashboard + APIs |
| Store records securely | Parameterized queries + hashed passwords |
| AI-based analytics | 5 ML endpoints |

---

## 4. Scope

- User authentication
- Product management
- Inventory tracking
- Billing system
- Order management
- SQL database operations
- AI-based prediction features

---

## 5. Functional Requirements

### 5.1 User Authentication

- Registration (`/signup`)
- Login (`/login`)
- Logout (`/logout`)
- Session management (Flask session)
- Password encryption (Werkzeug `generate_password_hash`)

### 5.2 Product Management

- Add, update, delete, search, list products
- Fields: name, category, price, stock

### 5.3 Inventory Management

- Stock tracking
- Increase/decrease stock (`/inventory/update`)
- Low stock alerts (dashboard, stock &lt; 10)

### 5.4 Billing System

- Generate invoices (orders table)
- Calculate subtotal + **tax** (configurable `TAX_RATE`)
- Online payment QR code
- Store billing records in `orders` + `order_items`

### 5.5 Order Management

- Create order on bill processing
- Order history (`/api/orders`, Orders tab)
- Track purchased products per order

### 5.6 AI Features

| Feature | Endpoint |
|---------|----------|
| Demand forecasting | `GET /ml/demand_forecast` |
| Product recommendation | `GET /ml/recommend` |
| Anomaly detection | `GET /ml/anomaly` |
| Price optimization | `GET /ml/price_opt` |
| Inventory optimization | `GET /ml/inventory_opt` |

---

## 6. Non-Functional Requirements

| Category | Implementation |
|----------|----------------|
| Performance | Indexed columns; direct SQL |
| Security | Parameterized queries; `.env` secrets |
| Reliability | Transactional billing; rollback on error |
| Scalability | Relational schema; normalized tables |

---

## 7. System Architecture

```text
Frontend (HTML/CSS/JS + Chart.js)
        ↓
Flask Backend (Blueprints + Services)
        ↓
Supabase PostgreSQL
        ↓
AI/ML Modules (ml/)
```

---

## 8. Database — Supabase (PostgreSQL)

**Hosted on:** Supabase cloud (`public` schema)

**Tables:** `users`, `products`, `orders`, `order_items`

Schema: [`../database/schema.sql`](../database/schema.sql)

---

## 9. ER Diagram

```text
+------------+       +-------------+       +------------+
|   USERS    |       |   ORDERS    |       |  PRODUCTS  |
+------------+       +-------------+       +------------+
| user_id PK |------<| user_id FK  |       | product_id |
| username   |       | order_id PK |       | name       |
| password   |       | subtotal    |       | category   |
| role       |       | tax         |       | price      |
+------------+       | total       |       | stock      |
                     | order_date  |       +------------+
                     +-------------+              ^
                            |                     |
                            v                     |
                     +-------------+       +------------+
                     | ORDER_ITEMS |------>| product_id |
                     +-------------+       +------------+
```

---

## 10. Database Schema

See [`../database/schema.sql`](../database/schema.sql) for full `CREATE TABLE` scripts.

---

## 11. SQL Query Examples

See [`../database/queries.sql`](../database/queries.sql).

---

## 12. Frontend Pages

| Page | Route | Purpose |
|------|-------|---------|
| Login | `/login` | User login |
| Signup | `/signup` | Registration |
| Dashboard | `/` | Overview + charts |
| Products | `/` (tab) or `/products` | Product CRUD |
| Inventory | `/` (tab) or `/inventory` | Stock tracking |
| Billing | `/` (tab) | Invoice generation |
| Orders | `/` (tab) | Order history |
| AI Insights | `/` (tab) | ML analytics |

---

## 13. Backend

- **Framework:** Flask
- **Structure:** Blueprints (`routes/`) + Services (`services/`)
- **DB access:** psycopg2 + parameterized queries via `DATABASE_URL`

---

## 14. Testing Checklist

- [ ] Login / signup validation
- [ ] Product CRUD via UI and API
- [ ] Supabase connection (`python setup.py`)
- [ ] Billing: subtotal + tax + total correct
- [ ] Stock decreases after order
- [ ] Order appears in Orders tab
- [ ] Low stock query: `SELECT * FROM products WHERE stock < 5`
- [ ] AI endpoints return JSON

---

## 15. Screenshots Required

See [`SCREENSHOT_CHECKLIST.md`](SCREENSHOT_CHECKLIST.md).

---

## 16. Future Scope

- Barcode scanner
- Mobile app
- Cloud deployment
- AI chatbot
- Role-based admin dashboard

---

## 17. Conclusion

AIVENTORY integrates database management (Supabase/PostgreSQL), web development (Flask), REST-style APIs, and machine learning for a complete DBMS + full-stack mini project suitable for SY BTech AIML / DBMS coursework.
