from datetime import datetime, timezone
from flask import Blueprint, g, jsonify, request, g
from app import db
from app.auth_middleware import require_auth
from app.models.author import Author
from app.auth_middleware import require_auth
import re

authors_bp = Blueprint('authors', __name__)

URL_PATTERN = re.compile(
    r'^https?://'
    r'(?:(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,6}\.?|'
    r'localhost|'
    r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})'
    r'(?::\d+)?'
    r'(?:/?|[/?]\S+)$', re.IGNORECASE
)


def is_valid_url(url):
    """Validate URL format."""
    if not url:
        return True
    return bool(URL_PATTERN.match(url))


@require_auth
@authors_bp.route('/authors', methods=['GET'])
@require_auth
def get_authors():
    """Get all authors (excludes soft-deleted)."""
    authors = Author.query.filter(Author.deletedAt.is_(None)).order_by(Author.name).all()
    return jsonify([author.to_dict() for author in authors])


@require_auth
@authors_bp.route('/authors/<uuid:author_id>', methods=['GET'])
@require_auth
def get_author(author_id):
    """Get a single author by UUID."""
    author = Author.query.filter(
        Author.id == author_id,
        Author.deletedAt.is_(None)
    ).first()

    if not author:
        return jsonify({'error': 'Author not found'}), 404

    return jsonify(author.to_dict())


@require_auth
@authors_bp.route('/authors', methods=['POST'])
@require_auth
def create_author():
    """Create a new author."""
    data = request.get_json()

    if not data:
        return jsonify({'error': 'No data provided'}), 400

    # Validate required fields
    name = data.get('name', '').strip()
    if not name:
        return jsonify({'error': 'Name is required'}), 400

    if len(name) > 150:
        return jsonify({'error': 'Name must be at most 150 characters'}), 400

    # Validate imageUrl if provided
    image_url = data.get('imageUrl')
    if image_url and not is_valid_url(image_url):
        return jsonify({'error': 'Invalid URL format for imageUrl'}), 400

    author = Author(
        name=name,
        bio=data.get('bio'),
        imageUrl=image_url
    )

    db.session.add(author)
    db.session.commit()

    return jsonify(author.to_dict()), 201


@require_auth
@authors_bp.route('/authors/<uuid:author_id>', methods=['PUT'])
@require_auth
def update_author(author_id):
    """Update an existing author."""
    author = Author.query.filter(
        Author.id == author_id,
        Author.deletedAt.is_(None)
    ).first()

    if not author:
        return jsonify({'error': 'Author not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    # Update fields
    if 'name' in data:
        name = data['name'].strip()
        if not name:
            return jsonify({'error': 'Name cannot be empty'}), 400
        if len(name) > 150:
            return jsonify({'error': 'Name must be at most 150 characters'}), 400
        author.name = name

    if 'bio' in data:
        author.bio = data['bio']

    if 'imageUrl' in data:
        image_url = data['imageUrl']
        if image_url and not is_valid_url(image_url):
            return jsonify({'error': 'Invalid URL format for imageUrl'}), 400
        author.imageUrl = image_url

    db.session.commit()

    return jsonify(author.to_dict())


@require_auth
@authors_bp.route('/authors/<uuid:author_id>', methods=['DELETE'])
@require_auth
def delete_author(author_id):
    """Soft-delete an author."""
    author = Author.query.filter(
        Author.id == author_id,
        Author.deletedAt.is_(None)
    ).first()

    if not author:
        return jsonify({'error': 'Author not found'}), 404

    author.deletedAt = datetime.now(timezone.utc)
    db.session.commit()

    return jsonify({'message': 'Author deleted successfully'}), 200
