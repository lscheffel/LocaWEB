import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_babel import Babel
from flask_migrate import Migrate
from config import Config
from models import db
from blueprints.auth import auth_bp
from blueprints.clients import clients_bp
from blueprints.properties import properties_bp
from blueprints.rentals import rentals_bp
from blueprints.reports import reports_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    Migrate(app, db)
    JWTManager(app)
    CORS(app)
    Babel(app)

    # Register blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(clients_bp)
    app.register_blueprint(properties_bp)
    app.register_blueprint(rentals_bp)
    app.register_blueprint(reports_bp)

    # Serve uploaded files
    @app.route('/uploads/<path:filename>')
    def uploaded_file(filename):
        return send_from_directory(os.path.join(app.root_path, 'uploads'), filename)

    # Create database tables
    with app.app_context():
        db.create_all()

    return app