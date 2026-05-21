# AIVENTORY — Screenshot Checklist for College Submission

Use this list when preparing your project report / viva. Capture **full screen** or **clear window** shots with readable text.

---

## A. Web Application (7 screenshots)

| # | What to capture | How to get it |
|---|-----------------|---------------|
| 1 | **Login page** | Open `http://127.0.0.1:5000/login` (before logging in) |
| 2 | **Signup page** | Open `http://127.0.0.1:5000/signup` |
| 3 | **Dashboard** | Log in → Dashboard tab (stats cards + chart visible) |
| 4 | **Product table** | Products tab with at least 3–5 products listed |
| 5 | **Inventory page** | Inventory tab showing stock table + low-stock items |
| 6 | **Billing page** | Billing tab with items in cart + subtotal/tax/total |
| 7 | **Order / bill success** | After "Process Bill" — alert or QR + Orders tab with new order |

**Optional (recommended):**

| 8 | **AI Insights tab** | Click "Refresh AI Analysis" with some orders in DB |
| 9 | **Online payment QR** | Billing with payment method = Online (QR visible) |

---

## B. Supabase Database (4 screenshots)

**Prerequisite:** Run `python setup.py` or `python database/init_db.py` + `populate_products.py`.

| # | What to capture | Steps in Supabase Dashboard |
|---|-----------------|-----------------------------|
| 10 | **Project overview** | supabase.com → your project dashboard |
| 11 | **Table Editor — all 4 tables** | Table Editor: `users`, `products`, `orders`, `order_items` |
| 12 | **products table data** | Open `products` — show sample rows |
| 13 | **orders + order_items** | After billing — show rows in both tables |

### Supabase access

1. Open [https://supabase.com/dashboard](https://supabase.com/dashboard)  
2. Select your project → **Table Editor**

---

## C. SQL Query Output (3 screenshots)

Run these in Supabase **SQL Editor** and screenshot the **result grid**:

| # | Query | File reference |
|---|--------|----------------|
| 14 | `SELECT * FROM products;` | `database/queries.sql` |
| 15 | `SELECT * FROM products WHERE stock < 5;` | Low stock |
| 16 | `SELECT SUM(total) AS total_sales FROM orders;` | Total sales |

**Bonus query (join):**

```sql
SELECT o.order_id, o.total, o.order_date, p.name, oi.quantity
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
JOIN products p ON oi.product_id = p.product_id;
```

---

## D. Before You Shoot — Quick test flow

1. `python database/init_db.py`
2. `python populate_products.py`
3. `python app.py`
4. Sign up → Log in
5. Add 1 product (if needed)
6. Billing: add 2 items → Process Bill (Cash or Online)
7. Open Orders tab → confirm order listed
8. Run SQL queries in Supabase SQL Editor

---

## E. Report section mapping

| Report section | Use screenshots |
|----------------|-----------------|
| Introduction / UI | #1–7 |
| Database design | #10–11 + ER diagram from `docs/PRD.md` |
| SQL implementation | #12–16 |
| Testing | #6–7 + query results |
| AI features | #8 (optional) |

---

## F. Common issues

| Problem | Fix |
|---------|-----|
| Login works but API fails | Create `.env` from `.env.example`; run `init_db.py` |
| Empty products | Run `python populate_products.py` |
| Can't connect to database | Check `DATABASE_URL` in `.env` (use DB password, URL-encoded) |
| `relation does not exist` | Run `python database/init_db.py` |

---

**Total minimum screenshots:** 16 (7 web + 4 DB structure + 3 SQL + 2 order proof)

Good luck with your submission.
