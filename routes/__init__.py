from routes.auth import auth_bp
from routes.pages import pages_bp
from routes.products import products_bp
from routes.inventory import inventory_bp
from routes.billing import billing_bp
from routes.orders import orders_bp
from routes.ml import ml_bp

ALL_BLUEPRINTS = [auth_bp, pages_bp, products_bp, inventory_bp, billing_bp, orders_bp, ml_bp]
