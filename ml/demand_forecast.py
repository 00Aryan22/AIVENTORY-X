import numpy as np
from sklearn.linear_model import LinearRegression


def forecast_demand(sales_history, products):
    """Predict next-period demand per product using linear regression on bill history."""
    if not products:
        return {"forecast": [], "message": "No products available"}

    qty_by_product = {}
    order = []
    for i, sale in enumerate(sales_history):
        pid = sale.get("product_id") or sale.get("product_name", "unknown")
        if pid not in qty_by_product:
            qty_by_product[pid] = []
            order.append(pid)
        qty_by_product[pid].append((i + 1, sale.get("quantity", 0)))

    forecasts = []
    for product in products:
        pid = str(product.get("product_id", product.get("name")))
        name = product.get("name", "Unknown")
        series = qty_by_product.get(pid) or qty_by_product.get(name, [])

        if len(series) >= 2:
            x = np.array([[p[0]] for p in series])
            y = np.array([p[1] for p in series])
            model = LinearRegression()
            model.fit(x, y)
            next_period = max(0, int(round(model.predict([[len(series) + 1]])[0])))
        elif len(series) == 1:
            next_period = series[0][1]
        else:
            next_period = max(1, product.get("stock", 0) // 4)

        forecasts.append({
            "product_id": pid,
            "product_name": name,
            "predicted_demand": next_period,
            "current_stock": product.get("stock", 0),
        })

    return {"forecast": forecasts, "model": "LinearRegression"}
