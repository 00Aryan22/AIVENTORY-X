from werkzeug.security import generate_password_hash, check_password_hash
from database.supabase_config import execute, fetch_one


def register_user(username: str, password: str):
    if fetch_one("SELECT user_id FROM users WHERE username = %s", (username,)):
        return False, "Username already exists."
    execute(
        "INSERT INTO users (username, password, role) VALUES (%s, %s, %s)",
        (username, generate_password_hash(password), "user"),
    )
    return True, None


def authenticate_user(username: str, password: str):
    user = fetch_one(
        "SELECT user_id, password FROM users WHERE username = %s",
        (username,),
    )
    if user and check_password_hash(user["password"], password):
        return user["user_id"]
    return None
