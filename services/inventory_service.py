from database.supabase_config import execute, fetch_one


def update_stock(product_id: str, quantity: int):
    product = fetch_one(
        "SELECT product_id, stock FROM products WHERE product_id = %s",
        (int(product_id),),
    )
    if not product:
        return None, "Product not found"
    new_stock = product["stock"] + quantity
    if new_stock < 0:
        return None, "Insufficient stock"
    execute(
        "UPDATE products SET stock = %s WHERE product_id = %s",
        (new_stock, int(product_id)),
    )
    return new_stock, None
