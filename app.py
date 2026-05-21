from flask import Flask
from flask_cors import CORS

from config import Config
from routes import ALL_BLUEPRINTS


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app)

    for bp in ALL_BLUEPRINTS:
        app.register_blueprint(bp)

    return app


app = create_app()

if __name__ == "__main__":
    app.run(debug=Config.FLASK_DEBUG, host="0.0.0.0", port=5000)
