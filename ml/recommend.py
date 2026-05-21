from collections import Counter


def recommend_products(sales_history, products, user_id=None):
    """Recommend products by co-purchase frequency and low-stock fast movers."""
    if not products:
        return {"recommendations": []}

    counts = Counter()
    for sale in sales_history:
        key = sale.get("product_name") or sale.get("product_id")
        if key:
            counts[key] += sale.get("quantity", 1)

    ranked_names = [name for name, _ in counts.most_common(5)]
    recommendations = []

    for product in products:
        name = product.get("name")
        if name in ranked_names:
            recommendations.append({
                "product_id": str(product.get("product_id", "")),
                "name": name,
                "reason": "Frequently sold",
                "score": counts[name],
            })

    if len(recommendations) < 3:
        for product in sorted(products, key=lambda p: p.get("stock", 0))[:3]:
            name = product.get("name")
            if not any(r["name"] == name for r in recommendations):
                recommendations.append({
                    "product_id": str(product.get("product_id", "")),
                    "name": name,
                    "reason": "Low stock — consider restocking",
                    "score": product.get("stock", 0),
                })

    return {"recommendations": recommendations[:5]}
