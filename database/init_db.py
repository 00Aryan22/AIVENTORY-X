"""Initialize Supabase/PostgreSQL tables from schema.sql. Run: python database/init_db.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database.supabase_config import get_connection

SCHEMA_PATH = os.path.join(os.path.dirname(__file__), "schema.sql")


def init_database():
    with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
        sql_script = f.read()

    conn = get_connection()
    try:
        conn.autocommit = True
        with conn.cursor() as cur:
            for statement in sql_script.split(";"):
                stmt = statement.strip()
                if stmt and not stmt.startswith("--"):
                    cur.execute(stmt)
        print("Supabase tables initialized successfully.")
    finally:
        conn.close()


if __name__ == "__main__":
    init_database()
