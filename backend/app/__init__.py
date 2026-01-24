from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS

from config import config

db = SQLAlchemy()
migrate = Migrate()


def create_app(config_name='default'):
    """Application factory."""
    app = Flask(__name__)
    app.config.from_object(config[config_name])

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)

    # Configure CORS for Next.js frontend
    CORS(app, origins=['http://localhost:3000'], supports_credentials=True)

    # Register blueprints
    from app.routes.books import books_bp
    from app.routes.stats import stats_bp

    app.register_blueprint(books_bp, url_prefix='/api')
    app.register_blueprint(stats_bp, url_prefix='/api')

    # Health check endpoint
    @app.route('/health')
    def health():
        return jsonify({'status': 'healthy', 'service': 'library-api'})

    return app
