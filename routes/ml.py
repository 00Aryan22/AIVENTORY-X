from flask import Blueprint, jsonify, session

from routes.auth import login_required
from services import ml_service

ml_bp = Blueprint("ml", __name__)


@ml_bp.route("/ml/demand_forecast")
@login_required
def demand_forecast():
    return jsonify(ml_service.get_demand_forecast())


@ml_bp.route("/ml/recommend")
@login_required
def recommend():
    return jsonify(ml_service.get_recommendations(session.get("user_id")))


@ml_bp.route("/ml/anomaly")
@login_required
def anomaly():
    return jsonify(ml_service.get_anomalies())


@ml_bp.route("/ml/price_opt")
@login_required
def price_opt():
    return jsonify(ml_service.get_price_optimization())


@ml_bp.route("/ml/inventory_opt")
@login_required
def inventory_opt():
    return jsonify(ml_service.get_inventory_optimization())
