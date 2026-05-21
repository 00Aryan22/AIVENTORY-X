import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-in-production")
    FLASK_DEBUG = os.getenv("FLASK_DEBUG", "True").lower() in ("true", "1", "yes")

    # Supabase PostgreSQL connection URI
    # Dashboard → Project Settings → Database → Connection string (URI)
    DATABASE_URL = os.getenv("DATABASE_URL", "")

    SUPABASE_URL = os.getenv("SUPABASE_URL", "")
    SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "")

    TAX_RATE = float(os.getenv("TAX_RATE", "18"))
