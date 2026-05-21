# Supabase Setup Guide for AIVENTORY

## 1. Create a Supabase project

1. Go to [https://supabase.com](https://supabase.com) and sign in  
2. Click **New Project**  
3. Choose organization, name (e.g. `aiventory`), database password  
4. Wait for the project to finish provisioning  

**Save your database password** — you need it for the connection string.

---

## 2. Get connection string

1. Open your project  
2. **Project Settings** (gear) → **Database**  
3. Under **Connection string**, choose **URI**  
4. Copy the string — it looks like:

```text
postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres
```

5. Replace `[YOUR-PASSWORD]` with your actual database password  

**Important:** Use the **database password**, not the `anon` API key.

If your password has special characters (`@`, `#`, `%`), [URL-encode](https://www.urlencoder.org/) them in the URI.

---

## 3. Optional API keys

**Project Settings → API**

- `SUPABASE_URL` — Project URL  
- `SUPABASE_ANON_KEY` — anon public key  

These are optional for the Flask app (SQL uses `DATABASE_URL` only) but useful for the dashboard.

---

## 4. Configure `.env`

```powershell
copy .env.example .env
notepad .env
```

```env
DATABASE_URL=postgresql://postgres.xxxxx:YOUR_PASSWORD@aws-0-xx.pooler.supabase.com:6543/postgres
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOi...
SECRET_KEY=any-random-long-string
TAX_RATE=18
```

---

## 5. Install & initialize

```powershell
pip install -r requirements.txt
python setup.py
```

Or manually:

```powershell
python database/init_db.py
python populate_products.py
python app.py
```

---

## 6. Create tables via Supabase SQL Editor (alternative)

Instead of `init_db.py`, paste [`database/schema.sql`](../database/schema.sql) into:

**SQL Editor → New query → Run**

---

## 7. View data in Supabase

**Table Editor** → tables: `users`, `products`, `orders`, `order_items`

Use this for project screenshots instead of phpMyAdmin.

---

## Troubleshooting

| Error | Fix |
|-------|-----|
| `DATABASE_URL` empty | Add URI to `.env` |
| `password authentication failed` | Wrong password in URI |
| `SSL required` | App auto-enables SSL for `supabase.co` hosts |
| `relation "products" does not exist` | Run `python database/init_db.py` |
| `could not connect` | Check internet; verify project is not paused |

---

## Connection modes

| Mode | Port | Use case |
|------|------|----------|
| Session pooler | 5432 | Long-lived connections |
| Transaction pooler | 6543 | Serverless / many short connections |

Either works with AIVENTORY.
