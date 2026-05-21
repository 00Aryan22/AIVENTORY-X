"""
AIVENTORY setup wizard for Supabase.
Creates .env, tests connection, initializes tables, seeds products.
Run: python setup.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
ENV_PATH = os.path.join(ROOT, ".env")
ENV_EXAMPLE = os.path.join(ROOT, ".env.example")


def write_env(database_url, supabase_url, supabase_key, secret, tax):
    content = f"""DATABASE_URL={database_url}
SUPABASE_URL={supabase_url}
SUPABASE_ANON_KEY={supabase_key}
SECRET_KEY={secret}
FLASK_DEBUG=True
TAX_RATE={tax}
"""
    with open(ENV_PATH, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"Created {ENV_PATH}")


def test_connection():
    from database.supabase_config import fetch_one
    result = fetch_one("SELECT 1 AS ok")
    print(f"Supabase connection OK: {result}")


def main():
    print("=== AIVENTORY Supabase Setup ===\n")

    if os.path.exists(ENV_PATH):
        overwrite = input(".env exists. Overwrite? (y/N): ").strip().lower()
        if overwrite != "y":
            print("Using existing .env")
        else:
            os.remove(ENV_PATH)

    if not os.path.exists(ENV_PATH):
        print("Get your connection string from:")
        print("  Supabase Dashboard → Project Settings → Database → Connection string → URI\n")
        database_url = input("DATABASE_URL: ").strip()
        if not database_url:
            print("DATABASE_URL is required.")
            sys.exit(1)
        supabase_url = input("SUPABASE_URL (optional): ").strip()
        supabase_key = input("SUPABASE_ANON_KEY (optional): ").strip()
        import secrets
        secret = secrets.token_hex(24)
        tax = input("TAX_RATE % [18]: ").strip() or "18"
        write_env(database_url, supabase_url, supabase_key, secret, tax)

    sys.path.insert(0, ROOT)
    from dotenv import load_dotenv
    load_dotenv(ENV_PATH)

    from config import Config
    if not Config.DATABASE_URL:
        print("DATABASE_URL missing in .env")
        sys.exit(1)

    try:
        test_connection()
    except Exception as e:
        print(f"\nConnection failed: {e}")
        print("Check DATABASE_URL in .env (use your database password, not anon key).")
        print("See docs/SETUP_SUPABASE.md")
        sys.exit(1)

    print("\nInitializing tables...")
    from database.init_db import init_database
    init_database()

    print("Seeding sample products...")
    from populate_products import SAMPLES
    from database.supabase_config import execute, fetch_all
    existing = fetch_all("SELECT COUNT(*)::int AS c FROM products")
    if existing and existing[0]["c"] > 0:
        print("Products already exist — skip seed.")
    else:
        for name, category, price, stock in SAMPLES:
            execute(
                "INSERT INTO products (name, category, price, stock) VALUES (%s, %s, %s, %s)",
                (name, category, price, stock),
            )
        print(f"Inserted {len(SAMPLES)} products.")

    print("\nSetup complete! Run: python app.py")


if __name__ == "__main__":
    main()
