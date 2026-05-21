import psycopg2
from psycopg2.extras import RealDictCursor

from config import Config


def get_connection():
    kwargs = {"cursor_factory": RealDictCursor}
    if "supabase.co" in (Config.DATABASE_URL or ""):
        kwargs["sslmode"] = "require"
    return psycopg2.connect(Config.DATABASE_URL, **kwargs)


def fetch_all(sql, params=None):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params or ())
            return cur.fetchall()
    finally:
        conn.close()


def fetch_one(sql, params=None):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params or ())
            return cur.fetchone()
    finally:
        conn.close()


def execute(sql, params=None):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params or ())
            conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def execute_returning(sql, params=None):
    """Run INSERT/UPDATE with RETURNING and return the first column value."""
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params or ())
            row = cur.fetchone()
            conn.commit()
            if not row:
                return None
            return row[0] if not isinstance(row, dict) else list(row.values())[0]
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def execute_many(sql, params_list):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.executemany(sql, params_list)
            conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
