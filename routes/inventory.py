from flask import Blueprint, request, jsonify

from routes.auth import login_required
from services import inventory_service

inventory_bp = Blueprint("inventory", __name__)


@inventory_bp.route("/inventory/update", methods=["POST"])
@login_required
def inventory_update():
    product_id = request.form.get("product_id") or (request.get_json(silent=True) or {}).get("product_id")
    quantity = request.form.get("quantity") or (request.get_json(silent=True) or {}).get("quantity")
    if not product_id or quantity is None:
        return jsonify({"error": "Missing product or quantity"}), 400
    try:
        quantity = int(quantity)
    except ValueError:
        return jsonify({"error": "Invalid quantity"}), 400

    new_stock, err = inventory_service.update_stock(product_id, quantity)
    if err:
        return jsonify({"error": err}), 400 if err != "Product not found" else 404
    return jsonify({"message": "Stock updated!", "new_stock": new_stock})
