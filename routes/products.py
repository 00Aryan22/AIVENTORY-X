from flask import Blueprint, request, jsonify, redirect, url_for

from routes.auth import login_required
from services import product_service

products_bp = Blueprint("products", __name__)


@products_bp.route("/api/products", methods=["GET"])
@login_required
def api_get_products():
    search = request.args.get("search", "").strip() or None
    return jsonify(product_service.list_products(search=search))


@products_bp.route("/api/products", methods=["POST"])
@login_required
def api_add_product():
    data = request.get_json(silent=True) or {}
    required = ("name", "category", "price", "stock")
    if not all(data.get(k) is not None for k in required):
        return jsonify({"error": "Missing required fields"}), 400
    try:
        product = product_service.create_product(data)
        return jsonify(product), 201
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid price or stock"}), 400


@products_bp.route("/api/products/<product_id>", methods=["PUT"])
@login_required
def api_update_product(product_id):
    data = request.get_json(silent=True) or {}
    product = product_service.update_product(product_id, data)
    if not product:
        return jsonify({"error": "Product not found"}), 404
    return jsonify(product)


@products_bp.route("/api/products/<product_id>", methods=["DELETE"])
@login_required
def api_delete_product(product_id):
    if not product_service.delete_product(product_id):
        return jsonify({"error": "Product not found"}), 404
    return jsonify({"success": True})


@products_bp.route("/product/add", methods=["POST"])
@login_required
def add_product_form():
    data = {
        "name": request.form.get("name"),
        "category": request.form.get("category"),
        "price": request.form.get("price"),
        "stock": request.form.get("stock"),
    }
    if all(data.values()):
        try:
            product_service.create_product(data)
        except (TypeError, ValueError):
            pass
    return redirect(url_for("pages.products_page"))


@products_bp.route("/product/delete/<product_id>", methods=["POST"])
@login_required
def delete_product_form(product_id):
    product_service.delete_product(product_id)
    return redirect(url_for("pages.products_page"))
