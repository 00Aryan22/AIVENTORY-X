from flask import Blueprint, jsonify, session

from routes.auth import login_required
from services import order_service

orders_bp = Blueprint("orders", __name__)


@orders_bp.route("/api/orders", methods=["GET"])
@login_required
def api_list_orders():
    orders = order_service.list_orders(user_id=session.get("user_id"))
    return jsonify(orders)


@orders_bp.route("/api/orders/<int:order_id>", methods=["GET"])
@login_required
def api_get_order(order_id):
    order = order_service.get_order(order_id)
    if not order:
        return jsonify({"error": "Order not found"}), 404
    return jsonify(order)
