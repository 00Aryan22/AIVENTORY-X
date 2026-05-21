"""Seed sample products into Supabase. Run after init_db.py."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

from database.supabase_config import execute, fetch_all

SAMPLES = [
    ("Wireless Mouse", "Electronics", 1200, 40),
    ("Denim Jeans", "Clothing", 1500, 25),
    ("Organic Honey", "Food", 450, 60),
    ("Notebook", "Books", 200, 100),
    ("Bluetooth Speaker", "Electronics", 3200, 12),
    ("Running Shoes", "Clothing", 3500, 18),
    ("Dark Chocolate", "Food", 250, 80),
    ("Smartwatch", "Electronics", 7000, 7),
]

if __name__ == "__main__":
    existing = fetch_all("SELECT COUNT(*)::int AS c FROM products")
    if existing and existing[0]["c"] > 0:
        print("Products already exist. Skipping seed.")
    else:
        for name, category, price, stock in SAMPLES:
            execute(
                "INSERT INTO products (name, category, price, stock) VALUES (%s, %s, %s, %s)",
                (name, category, price, stock),
            )
        print(f"Inserted {len(SAMPLES)} sample products.")
