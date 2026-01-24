from flask import Blueprint, jsonify, request, g
from sqlalchemy.exc import IntegrityError
from app import db
from app.models.user_favourite import UserFavourite
from app.models.book import Book
from app.auth_middleware import require_auth

favourites_bp = Blueprint('favourites', __name__)


@favourites_bp.route('/favourites', methods=['GET'])
@require_auth
def get_favourites():
    """Get current user's favourites."""
    favourites = UserFavourite.query.filter_by(
        userId=g.user['id']
    ).order_by(UserFavourite.addedAt.desc()).all()

    return jsonify([f.to_dict() for f in favourites])


@favourites_bp.route('/favourites/<uuid:favourite_id>', methods=['GET'])
@require_auth
def get_favourite(favourite_id):
    """Get a single favourite by UUID."""
    favourite = UserFavourite.query.filter(
        UserFavourite.id == favourite_id,
        UserFavourite.userId == g.user['id']
    ).first()

    if not favourite:
        return jsonify({'error': 'Favourite not found'}), 404

    return jsonify(favourite.to_dict())


@favourites_bp.route('/favourites', methods=['POST'])
@require_auth
def create_favourite():
    """Add a book to favourites."""
    data = request.get_json()

    if not data:
        return jsonify({'error': 'No data provided'}), 400

    # Validate required fields
    book_id = data.get('bookId')
    if not book_id:
        return jsonify({'error': 'bookId is required'}), 400

    # Check if book exists
    book = Book.query.get(book_id)
    if not book:
        return jsonify({'error': 'Book not found'}), 404

    favourite = UserFavourite(
        userId=g.user['id'],
        bookId=book_id,
        notes=data.get('notes')
    )

    try:
        db.session.add(favourite)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Book already in favourites'}), 409

    return jsonify(favourite.to_dict()), 201


@favourites_bp.route('/favourites/<uuid:favourite_id>', methods=['DELETE'])
@require_auth
def delete_favourite(favourite_id):
    """Remove a book from favourites (must be owner)."""
    favourite = UserFavourite.query.filter(
        UserFavourite.id == favourite_id,
        UserFavourite.userId == g.user['id']
    ).first()

    if not favourite:
        return jsonify({'error': 'Favourite not found'}), 404

    db.session.delete(favourite)
    db.session.commit()

    return jsonify({'message': 'Favourite removed successfully'}), 200
