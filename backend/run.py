import os
from app import create_app, db
from app.models.book import Book

app = create_app(os.environ.get('FLASK_ENV', 'development'))


@app.shell_context_processor
def make_shell_context():
    """Add database and models to shell context for debugging."""
    return {'db': db, 'Book': Book}


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
