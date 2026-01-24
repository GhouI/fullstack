from flask import Blueprint, jsonify, request
from app import db
from app.models.book import Book

books_bp = Blueprint('books', __name__)


@books_bp.route('/books', methods=['GET'])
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
def get_book(book_id):
    """Get a single book by ID."""
    book = Book.query.get_or_404(book_id)
    return jsonify(book.to_dict())


@books_bp.route('/books', methods=['POST'])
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
def delete_book(book_id):
    """Delete a book."""
    book = Book.query.get_or_404(book_id)

    db.session.delete(book)
    db.session.commit()

    return jsonify({'message': 'Book deleted successfully'}), 200


# ============================================
# ADVANCED TABLE FEATURES
# Aggregation, Grouping, Pivoting
# ============================================

@books_bp.route('/books/stats', methods=['GET'])
def get_books_stats():
    """
    AGGREGATION: Get summary statistics for books.
    Returns counts, averages, min/max values.
    """
    from sqlalchemy import func
    
    stats = db.session.query(
        func.count(Book.id).label('total_books'),
        func.count(Book.id).filter(Book.available == True).label('available_books'),
        func.count(Book.id).filter(Book.available == False).label('unavailable_books'),
        func.round(func.avg(Book.rating), 2).label('avg_rating'),
        func.min(Book.rating).label('min_rating'),
        func.max(Book.rating).label('max_rating'),
        func.count(func.distinct(Book.author)).label('unique_authors'),
        func.count(func.distinct(Book.genre)).label('unique_genres'),
        func.min(Book.published_year).label('oldest_year'),
        func.max(Book.published_year).label('newest_year')
    ).first()
    
    return jsonify({
        'total_books': stats.total_books,
        'available_books': stats.available_books,
        'unavailable_books': stats.unavailable_books,
        'avg_rating': float(stats.avg_rating) if stats.avg_rating else None,
        'min_rating': stats.min_rating,
        'max_rating': stats.max_rating,
        'unique_authors': stats.unique_authors,
        'unique_genres': stats.unique_genres,
        'year_range': {
            'oldest': stats.oldest_year,
            'newest': stats.newest_year
        }
    })


@books_bp.route('/books/by-genre', methods=['GET'])
def get_books_by_genre():
    """
    GROUPING: Get books grouped by genre with aggregated stats.
    """
    from sqlalchemy import func
    
    results = db.session.query(
        Book.genre,
        func.count(Book.id).label('count'),
        func.round(func.avg(Book.rating), 2).label('avg_rating'),
        func.count(Book.id).filter(Book.available == True).label('available')
    ).group_by(Book.genre).order_by(func.count(Book.id).desc()).all()
    
    return jsonify([
        {
            'genre': r.genre or 'Unknown',
            'count': r.count,
            'avg_rating': float(r.avg_rating) if r.avg_rating else None,
            'available': r.available
        }
        for r in results
    ])


@books_bp.route('/books/by-author', methods=['GET'])
def get_books_by_author():
    """
    GROUPING: Get books grouped by author with stats.
    """
    from sqlalchemy import func
    
    # Optional: limit to top N authors
    limit = request.args.get('limit', 20, type=int)
    
    results = db.session.query(
        Book.author,
        func.count(Book.id).label('book_count'),
        func.round(func.avg(Book.rating), 2).label('avg_rating'),
        func.min(Book.published_year).label('first_published'),
        func.max(Book.published_year).label('last_published')
    ).group_by(Book.author).order_by(func.count(Book.id).desc()).limit(limit).all()
    
    return jsonify([
        {
            'author': r.author,
            'book_count': r.book_count,
            'avg_rating': float(r.avg_rating) if r.avg_rating else None,
            'first_published': r.first_published,
            'last_published': r.last_published
        }
        for r in results
    ])


@books_bp.route('/books/pivot/genre-availability', methods=['GET'])
def get_genre_availability_pivot():
    """
    PIVOTING: Pivot table showing books per genre by availability status.
    Rows = genres, Columns = available/unavailable counts
    """
    from sqlalchemy import func, case
    
    results = db.session.query(
        Book.genre,
        func.count(case((Book.available == True, 1))).label('available'),
        func.count(case((Book.available == False, 1))).label('unavailable'),
        func.count(Book.id).label('total')
    ).group_by(Book.genre).order_by(Book.genre).all()
    
    return jsonify({
        'pivot': [
            {
                'genre': r.genre or 'Unknown',
                'available': r.available,
                'unavailable': r.unavailable,
                'total': r.total
            }
            for r in results
        ],
        'columns': ['genre', 'available', 'unavailable', 'total']
    })


@books_bp.route('/books/pivot/genre-decade', methods=['GET'])
def get_genre_decade_pivot():
    """
    PIVOTING: Pivot table showing books per genre by decade.
    Rows = genres, Columns = decades (1990s, 2000s, 2010s, 2020s)
    """
    from sqlalchemy import func, case
    
    results = db.session.query(
        Book.genre,
        func.count(case((Book.published_year.between(1990, 1999), 1))).label('1990s'),
        func.count(case((Book.published_year.between(2000, 2009), 1))).label('2000s'),
        func.count(case((Book.published_year.between(2010, 2019), 1))).label('2010s'),
        func.count(case((Book.published_year.between(2020, 2029), 1))).label('2020s'),
        func.count(Book.id).label('total')
    ).group_by(Book.genre).order_by(func.count(Book.id).desc()).all()
    
    return jsonify({
        'pivot': [
            {
                'genre': r.genre or 'Unknown',
                '1990s': getattr(r, '1990s'),
                '2000s': getattr(r, '2000s'),
                '2010s': getattr(r, '2010s'),
                '2020s': getattr(r, '2020s'),
                'total': r.total
            }
            for r in results
        ],
        'columns': ['genre', '1990s', '2000s', '2010s', '2020s', 'total']
    })


@books_bp.route('/books/search', methods=['GET'])
def search_books():
    """
    FULL-TEXT SEARCH: Search books using PostgreSQL full-text search.
    """
    from sqlalchemy import text
    
    query = request.args.get('q', '')
    if not query:
        return jsonify({'error': 'Search query required'}), 400
    
    # Use PostgreSQL full-text search
    sql = text('''
        SELECT id, title, author, genre, rating,
               ts_rank("searchVector", plainto_tsquery('english', :query)) as rank
        FROM books
        WHERE "searchVector" @@ plainto_tsquery('english', :query)
        ORDER BY rank DESC
        LIMIT 20
    ''')
    
    results = db.session.execute(sql, {'query': query}).fetchall()
    
    return jsonify([
        {
            'id': r.id,
            'title': r.title,
            'author': r.author,
            'genre': r.genre,
            'rating': r.rating,
            'relevance': round(r.rank, 4)
        }
        for r in results
    ])
