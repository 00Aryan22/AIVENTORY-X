from functools import wraps
from flask import Blueprint, render_template, request, redirect, url_for, session

from services import auth_service

auth_bp = Blueprint("auth", __name__)


def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if not session.get("user_id"):
            return redirect(url_for("auth.login"))
        return f(*args, **kwargs)
    return decorated


@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        if not username or not password:
            return render_template("login.html", error="Please enter both username and password.")
        user_id = auth_service.authenticate_user(username, password)
        if user_id:
            session["user_id"] = user_id
            session["username"] = username
            return redirect(url_for("pages.index"))
        return render_template("login.html", error="Invalid credentials.")
    return render_template("login.html", message=request.args.get("message"))


@auth_bp.route("/signup", methods=["GET", "POST"])
def signup():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        if not username or not password:
            return render_template("signup.html", error="Please enter both username and password.")
        ok, err = auth_service.register_user(username, password)
        if not ok:
            return render_template("signup.html", error=err)
        return redirect(url_for("auth.login", message="Registration successful! Please log in."))
    return render_template("signup.html")


@auth_bp.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("auth.login"))
