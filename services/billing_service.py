import base64
from io import BytesIO

import qrcode
from config import Config
from database.supabase_config import fetch_all, fetch_one, get_connection


def process_bill(items: list, payment_method: str, user_id=None):
    subtotal = 0
    line_items = []

    conn = get_connection()
    try:
        with conn.cursor() as cur:
            for item in items:
                product_id = int(item.get("productId"))
                quantity = int(item.get("quantity", 0))
                if quantity <= 0:
                    return None, "Invalid quantity"

                cur.execute(
                    "SELECT product_id, name, price, stock FROM products WHERE product_id = %s FOR UPDATE",
                    (product_id,),
                )
                product = cur.fetchone()
                if not product:
                    return None, "Product not found"
                if product["stock"] < quantity:
                    return None, f"Insufficient stock for {product['name']}"

                item_subtotal = float(product["price"]) * quantity
                subtotal += item_subtotal
                line_items.append({
                    "product": product,
                    "quantity": quantity,
                    "subtotal": item_subtotal,
                })

            tax = round(subtotal * Config.TAX_RATE / 100, 2)
            total = round(subtotal + tax, 2)

            cur.execute(
                """INSERT INTO orders (user_id, subtotal, tax, total, payment_method)
                   VALUES (%s, %s, %s, %s, %s) RETURNING order_id""",
                (user_id, subtotal, tax, total, payment_method),
            )
            order_id = cur.fetchone()["order_id"]

            bill_summary = []
            for line in line_items:
                p = line["product"]
                qty = line["quantity"]
                item_sub = line["subtotal"]
                cur.execute(
                    "UPDATE products SET stock = stock - %s WHERE product_id = %s",
                    (qty, p["product_id"]),
                )
                cur.execute(
                    """INSERT INTO order_items (order_id, product_id, quantity, subtotal)
                       VALUES (%s, %s, %s, %s)""",
                    (order_id, p["product_id"], qty, item_sub),
                )
                bill_summary.append({
                    "product_id": p["product_id"],
                    "product_name": p["name"],
                    "quantity": qty,
                    "price_per_unit": float(p["price"]),
                    "subtotal": item_sub,
                })

            conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

    qr_code_base64 = None
    payment_info = f"Pay ₹{total:.2f} (incl. {Config.TAX_RATE}% tax)"
    if payment_method == "online":
        qr = qrcode.make(payment_info)
        buffered = BytesIO()
        qr.save(buffered, format="PNG")
        qr_code_base64 = base64.b64encode(buffered.getvalue()).decode("utf-8")

    return {
        "message": "Billing successful!",
        "order_id": order_id,
        "subtotal": subtotal,
        "tax": tax,
        "tax_rate": Config.TAX_RATE,
        "total": total,
        "qr_code_base64": qr_code_base64,
        "items": bill_summary,
    }, None


def get_bill_stats():
    row = fetch_one("SELECT COALESCE(SUM(total), 0) AS total_sales, COUNT(*)::int AS order_count FROM orders")
    recent_rows = fetch_all(
        """SELECT order_id, total, subtotal, tax, payment_method, order_date
           FROM orders ORDER BY order_date DESC LIMIT 10"""
    )
    recent = []
    for r in recent_rows:
        recent.append({
            "order_id": r["order_id"],
            "total": float(r["total"]),
            "subtotal": float(r["subtotal"]),
            "tax": float(r["tax"]),
            "payment_method": r["payment_method"],
            "timestamp": r["order_date"].isoformat() if r["order_date"] else None,
        })
    return {
        "total_sales": float(row["total_sales"]) if row else 0,
        "order_count": row["order_count"] if row else 0,
        "tax_rate": Config.TAX_RATE,
        "recent_orders": recent,
        "recent_bills": recent,
    }
