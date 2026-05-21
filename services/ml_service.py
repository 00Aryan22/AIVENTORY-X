from database.supabase_config import fetch_all
from ml.anomaly import detect_anomalies
from ml.demand_forecast import forecast_demand
from ml.inventory_opt import optimize_inventory
from ml.price_opt import optimize_price
from ml.recommend import recommend_products


def _sales_history_from_orders():
    rows = fetch_all(
        """SELECT oi.product_id, p.name AS product_name, oi.quantity, oi.subtotal AS total
           FROM order_items oi
           JOIN products p ON oi.product_id = p.product_id
           ORDER BY oi.item_id"""
    )
    return [
        {
            "product_id": r["product_id"],
            "product_name": r["product_name"],
            "quantity": r["quantity"],
            "total": float(r["total"]),
        }
        for r in rows
    ]


def _products_list():
    return fetch_all("SELECT * FROM products ORDER BY product_id")


def get_demand_forecast():
    return forecast_demand(_sales_history_from_orders(), _products_list())


def get_recommendations(user_id=None):
    return recommend_products(_sales_history_from_orders(), _products_list(), user_id)


def get_anomalies():
    return detect_anomalies(_products_list(), _sales_history_from_orders())


def get_price_optimization():
    return optimize_price(_sales_history_from_orders(), _products_list())


def get_inventory_optimization():
    return optimize_inventory(_products_list(), _sales_history_from_orders())
