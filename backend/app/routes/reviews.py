from datetime import datetime, timezone
from flask import Blueprint, jsonify, request, g
from sqlalchemy.exc import IntegrityError
from app import db
from app.models.review import Review
from app.models.book import Book
from app.auth_middleware import require_auth

reviews_bp = Blueprint('reviews', __name__)


@reviews_bp.route('/reviews', methods=['GET'])
@require_auth
def get_reviews():
    """Get reviews with optional filtering by bookId."""
    query = Review.query.filter(Review.deletedAt.is_(None))

    # Filter by bookId if provided
    book_id = request.args.get('bookId', type=int)
    if book_id:
        query = query.filter(Review.bookId == book_id)

    reviews = query.order_by(Review.createdAt.desc()).all()
    return jsonify([review.to_dict() for review in reviews])


@reviews_bp.route('/reviews/<uuid:review_id>', methods=['GET'])
@require_auth
def get_review(review_id):
    """Get a single review by UUID."""
    review = Review.query.filter(
        Review.id == review_id,
        Review.deletedAt.is_(None)
    ).first()

    if not review:
        return jsonify({'error': 'Review not found'}), 404

    return jsonify(review.to_dict())


@reviews_bp.route('/reviews', methods=['POST'])
@require_auth
def create_review():
    """Create a new review."""
    data = request.get_json()

    if not data:
        return jsonify({'error': 'No data provided'}), 400

    # Validate required fields
    book_id = data.get('bookId')
    if not book_id:
        return jsonify({'error': 'bookId is required'}), 400

    rating = data.get('rating')
    if rating is None:
        return jsonify({'error': 'rating is required'}), 400

    # Validate rating range
    try:
        rating = int(rating)
        if rating < 1 or rating > 5:
            return jsonify({'error': 'Rating must be between 1 and 5'}), 400
    except (ValueError, TypeError):
        return jsonify({'error': 'Rating must be a number between 1 and 5'}), 400

    # Check if book exists
    book = Book.query.get(book_id)
    if not book:
        return jsonify({'error': 'Book not found'}), 404

    review = Review(
        bookId=book_id,
        userId=g.user['id'],
        rating=rating,
        reviewText=data.get('reviewText')
    )

    try:
        db.session.add(review)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'You have already reviewed this book'}), 409

    return jsonify(review.to_dict()), 201


@reviews_bp.route('/reviews/<uuid:review_id>', methods=['PUT'])
@require_auth
def update_review(review_id):
    """Update a review (must be owner)."""
    review = Review.query.filter(
        Review.id == review_id,
        Review.userId == g.user['id'],
        Review.deletedAt.is_(None)
    ).first()

    if not review:
        return jsonify({'error': 'Review not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    if 'rating' in data:
        try:
            rating = int(data['rating'])
            if rating < 1 or rating > 5:
                return jsonify({'error': 'Rating must be between 1 and 5'}), 400
            review.rating = rating
        except (ValueError, TypeError):
            return jsonify({'error': 'Rating must be a number between 1 and 5'}), 400

    if 'reviewText' in data:
        review.reviewText = data['reviewText']

    db.session.commit()

    return jsonify(review.to_dict())


@reviews_bp.route('/reviews/<uuid:review_id>', methods=['DELETE'])
@require_auth
def delete_review(review_id):
    """Soft-delete a review (must be owner)."""
    review = Review.query.filter(
        Review.id == review_id,
        Review.userId == g.user['id'],
        Review.deletedAt.is_(None)
    ).first()

    if not review:
        return jsonify({'error': 'Review not found'}), 404

    review.deletedAt = datetime.now(timezone.utc)
    db.session.commit()

    return jsonify({'message': 'Review deleted successfully'}), 200
