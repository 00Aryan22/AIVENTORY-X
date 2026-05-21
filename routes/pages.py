from flask import Blueprint, render_template

from routes.auth import login_required
from services import product_service

pages_bp = Blueprint("pages", __name__)


@pages_bp.route("/")
@login_required
def index():
    return render_template("index.html")


@pages_bp.route("/products")
@login_required
def products_page():
    products = product_service.list_products()
    return render_template("products.html", products=products)


@pages_bp.route("/inventory")
@login_required
def inventory_page():
    products = product_service.list_products()
    return render_template("inventory.html", products=products)


@pages_bp.route("/billing")
@login_required
def billing_page():
    products = product_service.list_products()
    return render_template("billing.html", products=products)
