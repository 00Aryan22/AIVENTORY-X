import numpy as np
from sklearn.ensemble import IsolationForest


def detect_anomalies(products, sales_history):
    """Flag unusual stock levels and sales spikes using Isolation Forest + z-score."""
    anomalies = []

    if products:
        stocks = np.array([[p.get("stock", 0), p.get("price", 0)] for p in products])
        if len(products) >= 3:
            clf = IsolationForest(contamination=0.2, random_state=42)
            labels = clf.fit_predict(stocks)
            for product, label in zip(products, labels):
                if label == -1:
                    anomalies.append({
                        "type": "inventory",
                        "product_name": product.get("name"),
                        "message": "Unusual stock/price combination",
                        "stock": product.get("stock"),
                        "price": product.get("price"),
                    })

    if sales_history:
        quantities = [s.get("quantity", 0) for s in sales_history]
        if len(quantities) >= 3:
            mean = np.mean(quantities)
            std = np.std(quantities) or 1
            for sale in sales_history:
                q = sale.get("quantity", 0)
                z = abs((q - mean) / std)
                if z > 2:
                    anomalies.append({
                        "type": "sales",
                        "product_name": sale.get("product_name"),
                        "message": f"Unusual sale quantity (z={z:.2f})",
                        "quantity": q,
                    })

    return {"anomalies": anomalies}
