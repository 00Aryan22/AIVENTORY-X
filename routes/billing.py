from flask import Blueprint, request, jsonify, session

from routes.auth import login_required
from services import billing_service

billing_bp = Blueprint("billing", __name__)


@billing_bp.route("/billing", methods=["POST"])
@login_required
def process_billing():
    data = request.get_json(silent=True)
    if not data or "items" not in data or not data["items"]:
        return jsonify({"error": "No items provided"}), 400

    result, err = billing_service.process_bill(
        data["items"],
        data.get("payment_method", "cash"),
        session.get("user_id"),
    )
    if err:
        return jsonify({"error": err}), 400
    return jsonify(result)


@billing_bp.route("/api/stats", methods=["GET"])
@login_required
def bill_stats():
    return jsonify(billing_service.get_bill_stats())
