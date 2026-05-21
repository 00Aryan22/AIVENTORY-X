def optimize_price(sales_history, products):
    """Suggest prices from demand elasticity heuristic on bill history."""
    sales_by_name = {}
    for sale in sales_history:
        name = sale.get("product_name")
        if name:
            sales_by_name[name] = sales_by_name.get(name, 0) + sale.get("quantity", 0)

    suggestions = []
    for product in products:
        name = product.get("name")
        current = float(product.get("price", 0))
        demand = sales_by_name.get(name, 0)

        if demand >= 10:
            suggested = round(current * 1.05, 2)
            reason = "High demand — slight price increase"
        elif demand <= 2:
            suggested = round(current * 0.95, 2)
            reason = "Low demand — promotional pricing"
        else:
            suggested = current
            reason = "Stable demand — keep current price"

        suggestions.append({
            "product_id": str(product.get("product_id", "")),
            "name": name,
            "current_price": current,
            "suggested_price": suggested,
            "reason": reason,
        })

    return {"optimal_prices": suggestions}
