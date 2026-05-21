def optimize_inventory(products, sales_history):
    """Reorder points from average sales and safety stock."""
    sales_by_name = {}
    for sale in sales_history:
        name = sale.get("product_name")
        if name:
            sales_by_name[name] = sales_by_name.get(name, 0) + sale.get("quantity", 0)

    recommendations = []
    for product in products:
        name = product.get("name")
        stock = int(product.get("stock", 0))
        avg_sales = sales_by_name.get(name, 0) / max(1, len(sales_history) or 1)
        reorder_point = max(5, int(avg_sales * 3))
        suggested_order = max(0, reorder_point - stock)

        status = "ok"
        if stock < reorder_point:
            status = "reorder"
        elif stock > reorder_point * 3:
            status = "overstock"

        recommendations.append({
            "product_id": str(product.get("product_id", "")),
            "name": name,
            "current_stock": stock,
            "reorder_point": reorder_point,
            "suggested_reorder_qty": suggested_order,
            "status": status,
        })

    return {"optimal_inventory": recommendations}
