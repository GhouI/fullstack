from flask import Blueprint, jsonify, request, g
from app import db
from app.models.book import Book
from app.auth_middleware import require_auth

books_bp = Blueprint('books', __name__)


@books_bp.route('/books', methods=['GET'])
@require_auth
def get_books():
    """Get all books with optional filters."""
    query = Book.query

    # Filter by availability
    available = request.args.get('available')
    if available is not None:
        query = query.filter(Book.available == (available.lower() == 'true'))

    # Filter by genre
    genre = request.args.get('genre')
    if genre:
        query = query.filter(Book.genre.ilike(f'%{genre}%'))

    # Filter by author
    author = request.args.get('author')
    if author:
        query = query.filter(Book.author.ilike(f'%{author}%'))

    books = query.order_by(Book.created_at.desc()).all()
    return jsonify([book.to_dict() for book in books])


@books_bp.route('/books/<int:book_id>', methods=['GET'])
@require_auth
def get_book(book_id):
    """Get a single book by ID."""
    book = Book.query.get_or_404(book_id)
    return jsonify(book.to_dict())


@books_bp.route('/books', methods=['POST'])
@require_auth
def create_book():
    """Create a new book."""
    data = request.get_json()

    if not data:
        return jsonify({'error': 'No data provided'}), 400

    if not data.get('title'):
        return jsonify({'error': 'Title is required'}), 400

    if not data.get('author'):
        return jsonify({'error': 'Author is required'}), 400

    # Check for duplicate ISBN
    if data.get('isbn'):
        existing = Book.query.filter_by(isbn=data['isbn']).first()
        if existing:
            return jsonify({'error': 'A book with this ISBN already exists'}), 409

    book = Book(
        title=data['title'],
        author=data['author'],
        isbn=data.get('isbn'),
        published_year=data.get('published_year'),
        genre=data.get('genre'),
        description=data.get('description'),
        available=data.get('available', True)
    )

    db.session.add(book)
    db.session.commit()

    return jsonify(book.to_dict()), 201


@books_bp.route('/books/<int:book_id>', methods=['PUT'])
@require_auth
def update_book(book_id):
    """Update an existing book."""
    book = Book.query.get_or_404(book_id)
    data = request.get_json()

    if not data:
        return jsonify({'error': 'No data provided'}), 400

    # Check for duplicate ISBN if changing it
    if data.get('isbn') and data['isbn'] != book.isbn:
        existing = Book.query.filter_by(isbn=data['isbn']).first()
        if existing:
            return jsonify({'error': 'A book with this ISBN already exists'}), 409

    # Update fields
    if 'title' in data:
        book.title = data['title']
    if 'author' in data:
        book.author = data['author']
    if 'isbn' in data:
        book.isbn = data['isbn']
    if 'published_year' in data:
        book.published_year = data['published_year']
    if 'genre' in data:
        book.genre = data['genre']
    if 'description' in data:
        book.description = data['description']
    if 'available' in data:
        book.available = data['available']

    db.session.commit()

    return jsonify(book.to_dict())


@books_bp.route('/books/<int:book_id>', methods=['DELETE'])
@require_auth
def delete_book(book_id):
    """Delete a book."""
    book = Book.query.get_or_404(book_id)

    db.session.delete(book)
    db.session.commit()

    return jsonify({'message': 'Book deleted successfully'}), 200
