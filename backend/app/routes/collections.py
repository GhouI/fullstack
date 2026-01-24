from datetime import datetime, timezone
from flask import Blueprint, jsonify, request, g
from sqlalchemy.exc import IntegrityError
from app import db
from app.models.collection import Collection, CollectionBook
from app.models.book import Book
from app.auth_middleware import require_auth

collections_bp = Blueprint('collections', __name__)


@collections_bp.route('/collections', methods=['GET'])
@require_auth
def get_collections():
    """Get current user's collections."""
    collections = Collection.query.filter(
        Collection.userId == g.user['id'],
        Collection.deletedAt.is_(None)
    ).order_by(Collection.name).all()

    return jsonify([c.to_dict() for c in collections])


@collections_bp.route('/collections/<uuid:collection_id>', methods=['GET'])
@require_auth
def get_collection(collection_id):
    """Get a single collection with books."""
    collection = Collection.query.filter(
        Collection.id == collection_id,
        Collection.userId == g.user['id'],
        Collection.deletedAt.is_(None)
    ).first()

    if not collection:
        return jsonify({'error': 'Collection not found'}), 404

    return jsonify(collection.to_dict(include_books=True))


@collections_bp.route('/collections', methods=['POST'])
@require_auth
def create_collection():
    """Create a new collection."""
    data = request.get_json()

    if not data:
        return jsonify({'error': 'No data provided'}), 400

    # Validate required fields
    name = data.get('name', '').strip()
    if not name:
        return jsonify({'error': 'Name is required'}), 400

    if len(name) > 100:
        return jsonify({'error': 'Name must be at most 100 characters'}), 400

    collection = Collection(
        userId=g.user['id'],
        name=name,
        description=data.get('description')
    )

    try:
        db.session.add(collection)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'A collection with this name already exists'}), 409

    return jsonify(collection.to_dict()), 201


@collections_bp.route('/collections/<uuid:collection_id>', methods=['PUT'])
@require_auth
def update_collection(collection_id):
    """Update a collection (must be owner)."""
    collection = Collection.query.filter(
        Collection.id == collection_id,
        Collection.userId == g.user['id'],
        Collection.deletedAt.is_(None)
    ).first()

    if not collection:
        return jsonify({'error': 'Collection not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    if 'name' in data:
        name = data['name'].strip()
        if not name:
            return jsonify({'error': 'Name cannot be empty'}), 400
        if len(name) > 100:
            return jsonify({'error': 'Name must be at most 100 characters'}), 400
        collection.name = name

    if 'description' in data:
        collection.description = data['description']

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'A collection with this name already exists'}), 409

    return jsonify(collection.to_dict())


@collections_bp.route('/collections/<uuid:collection_id>', methods=['DELETE'])
@require_auth
def delete_collection(collection_id):
    """Soft-delete a collection (must be owner)."""
    collection = Collection.query.filter(
        Collection.id == collection_id,
        Collection.userId == g.user['id'],
        Collection.deletedAt.is_(None)
    ).first()

    if not collection:
        return jsonify({'error': 'Collection not found'}), 404

    collection.deletedAt = datetime.now(timezone.utc)
    db.session.commit()

    return jsonify({'message': 'Collection deleted successfully'}), 200


# Collection Books junction endpoints
@collections_bp.route('/collections/<uuid:collection_id>/books', methods=['POST'])
@require_auth
def add_book_to_collection(collection_id):
    """Add a book to a collection."""
    collection = Collection.query.filter(
        Collection.id == collection_id,
        Collection.userId == g.user['id'],
        Collection.deletedAt.is_(None)
    ).first()

    if not collection:
        return jsonify({'error': 'Collection not found'}), 404

    data = request.get_json()
    if not data or 'bookId' not in data:
        return jsonify({'error': 'bookId is required'}), 400

    book_id = data['bookId']

    # Check if book exists
    book = Book.query.get(book_id)
    if not book:
        return jsonify({'error': 'Book not found'}), 404

    # Check if already in collection
    existing = CollectionBook.query.filter_by(
        collectionId=collection_id,
        bookId=book_id
    ).first()

    if existing:
        return jsonify({'error': 'Book already in collection'}), 409

    collection_book = CollectionBook(
        collectionId=collection_id,
        bookId=book_id
    )

    db.session.add(collection_book)
    db.session.commit()

    return jsonify(collection_book.to_dict()), 201


@collections_bp.route('/collections/<uuid:collection_id>/books/<int:book_id>', methods=['DELETE'])
@require_auth
def remove_book_from_collection(collection_id, book_id):
    """Remove a book from a collection."""
    collection = Collection.query.filter(
        Collection.id == collection_id,
        Collection.userId == g.user['id'],
        Collection.deletedAt.is_(None)
    ).first()

    if not collection:
        return jsonify({'error': 'Collection not found'}), 404

    collection_book = CollectionBook.query.filter_by(
        collectionId=collection_id,
        bookId=book_id
    ).first()

    if not collection_book:
        return jsonify({'error': 'Book not in collection'}), 404

    db.session.delete(collection_book)
    db.session.commit()

    return jsonify({'message': 'Book removed from collection'}), 200
