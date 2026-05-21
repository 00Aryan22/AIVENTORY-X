from database.supabase_config import execute, fetch_all, fetch_one


def _serialize(row):
    if not row:
        return None
    price = float(row["price"])
    return {
        "product_id": row["product_id"],
        "_id": row["product_id"],
        "name": row["name"],
        "category": row["category"],
        "price": price,
        "stock": row["stock"],
    }


def list_products(search=None):
    if search:
        pattern = f"%{search}%"
        rows = fetch_all(
            "SELECT * FROM products WHERE name LIKE %s OR category LIKE %s ORDER BY product_id",
            (pattern, pattern),
        )
    else:
        rows = fetch_all("SELECT * FROM products ORDER BY product_id")
    return [_serialize(r) for r in rows]


def get_product(product_id):
    row = fetch_one("SELECT * FROM products WHERE product_id = %s", (int(product_id),))
    return _serialize(row)


def create_product(data: dict):
    row = fetch_one(
        "INSERT INTO products (name, category, price, stock) VALUES (%s, %s, %s, %s) RETURNING product_id",
        (data["name"], data["category"], float(data["price"]), int(data["stock"])),
    )
    return get_product(row["product_id"])


def update_product(product_id: str, data: dict):
    fields = []
    params = []
    for key, col, cast in (
        ("name", "name", str),
        ("category", "category", str),
        ("price", "price", float),
        ("stock", "stock", int),
    ):
        if key in data and data[key] is not None:
            fields.append(f"{col} = %s")
            params.append(cast(data[key]))
    if not fields:
        return get_product(product_id)
    params.append(int(product_id))
    execute(f"UPDATE products SET {', '.join(fields)} WHERE product_id = %s", tuple(params))
    return get_product(product_id)


def delete_product(product_id: str):
    execute("DELETE FROM products WHERE product_id = %s", (int(product_id),))
    return True


def get_low_stock(threshold=5):
    rows = fetch_all("SELECT * FROM products WHERE stock < %s ORDER BY stock", (threshold,))
    return [_serialize(r) for r in rows]
