from database.supabase_config import fetch_all, fetch_one


def list_orders(user_id=None, limit=50):
    if user_id:
        rows = fetch_all(
            """SELECT o.order_id, o.user_id, o.subtotal, o.tax, o.total,
                      o.payment_method, o.order_date, u.username
               FROM orders o
               LEFT JOIN users u ON o.user_id = u.user_id
               WHERE o.user_id = %s
               ORDER BY o.order_date DESC LIMIT %s""",
            (user_id, limit),
        )
    else:
        rows = fetch_all(
            """SELECT o.order_id, o.user_id, o.subtotal, o.tax, o.total,
                      o.payment_method, o.order_date, u.username
               FROM orders o
               LEFT JOIN users u ON o.user_id = u.user_id
               ORDER BY o.order_date DESC LIMIT %s""",
            (limit,),
        )
    orders = []
    for row in rows:
        order = {
            "order_id": row["order_id"],
            "user_id": row["user_id"],
            "username": row.get("username"),
            "subtotal": float(row["subtotal"]),
            "tax": float(row["tax"]),
            "total": float(row["total"]),
            "payment_method": row["payment_method"],
            "order_date": row["order_date"].isoformat() if row["order_date"] else None,
            "items": get_order_items(row["order_id"]),
        }
        orders.append(order)
    return orders


def get_order(order_id):
    row = fetch_one(
        """SELECT o.*, u.username FROM orders o
           LEFT JOIN users u ON o.user_id = u.user_id
           WHERE o.order_id = %s""",
        (int(order_id),),
    )
    if not row:
        return None
    return {
        "order_id": row["order_id"],
        "user_id": row["user_id"],
        "username": row.get("username"),
        "subtotal": float(row["subtotal"]),
        "tax": float(row["tax"]),
        "total": float(row["total"]),
        "payment_method": row["payment_method"],
        "order_date": row["order_date"].isoformat() if row["order_date"] else None,
        "items": get_order_items(row["order_id"]),
    }


def get_order_items(order_id):
    rows = fetch_all(
        """SELECT oi.item_id, oi.product_id, oi.quantity, oi.subtotal, p.name AS product_name
           FROM order_items oi
           JOIN products p ON oi.product_id = p.product_id
           WHERE oi.order_id = %s""",
        (int(order_id),),
    )
    return [
        {
            "item_id": r["item_id"],
            "product_id": r["product_id"],
            "product_name": r["product_name"],
            "quantity": r["quantity"],
            "subtotal": float(r["subtotal"]),
        }
        for r in rows
    ]
