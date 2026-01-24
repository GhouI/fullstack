from flask import Blueprint, jsonify, request, g
from sqlalchemy.exc import IntegrityError
from app import db
from app.models.user_profile import UserProfile
from app.auth_middleware import require_auth
import re

profiles_bp = Blueprint('profiles', __name__)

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


@profiles_bp.route('/profiles/me', methods=['GET'])
@require_auth
def get_my_profile():
    """Get current user's profile."""
    profile = UserProfile.query.filter_by(userId=g.user['id']).first()

    if not profile:
        return jsonify({'error': 'Profile not found'}), 404

    return jsonify(profile.to_dict())


@profiles_bp.route('/profiles', methods=['POST'])
@require_auth
def create_profile():
    """Create a profile for the current user."""
    data = request.get_json() or {}

    # Validation
    location = data.get('location')
    if location and len(location) > 100:
        return jsonify({'error': 'Location must be at most 100 characters'}), 400

    website = data.get('website')
    if website:
        if len(website) > 255:
            return jsonify({'error': 'Website must be at most 255 characters'}), 400
        if not is_valid_url(website):
            return jsonify({'error': 'Invalid URL format for website'}), 400

    favorite_genre = data.get('favoriteGenre')
    if favorite_genre and len(favorite_genre) > 50:
        return jsonify({'error': 'Favorite genre must be at most 50 characters'}), 400

    reading_goal = data.get('readingGoal')
    if reading_goal is not None:
        try:
            reading_goal = int(reading_goal)
            if reading_goal < 1:
                return jsonify({'error': 'Reading goal must be a positive integer'}), 400
        except (ValueError, TypeError):
            return jsonify({'error': 'Reading goal must be a positive integer'}), 400

    profile = UserProfile(
        userId=g.user['id'],
        bio=data.get('bio'),
        location=location,
        website=website,
        favoriteGenre=favorite_genre,
        readingGoal=reading_goal if reading_goal else 12,
        isPublic=data.get('isPublic', True)
    )

    try:
        db.session.add(profile)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Profile already exists for this user'}), 409

    return jsonify(profile.to_dict()), 201


@profiles_bp.route('/profiles/me', methods=['PUT'])
@require_auth
def update_my_profile():
    """Update current user's profile."""
    profile = UserProfile.query.filter_by(userId=g.user['id']).first()

    if not profile:
        return jsonify({'error': 'Profile not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    if 'bio' in data:
        profile.bio = data['bio']

    if 'location' in data:
        location = data['location']
        if location and len(location) > 100:
            return jsonify({'error': 'Location must be at most 100 characters'}), 400
        profile.location = location

    if 'website' in data:
        website = data['website']
        if website:
            if len(website) > 255:
                return jsonify({'error': 'Website must be at most 255 characters'}), 400
            if not is_valid_url(website):
                return jsonify({'error': 'Invalid URL format for website'}), 400
        profile.website = website

    if 'favoriteGenre' in data:
        favorite_genre = data['favoriteGenre']
        if favorite_genre and len(favorite_genre) > 50:
            return jsonify({'error': 'Favorite genre must be at most 50 characters'}), 400
        profile.favoriteGenre = favorite_genre

    if 'readingGoal' in data:
        reading_goal = data['readingGoal']
        if reading_goal is not None:
            try:
                reading_goal = int(reading_goal)
                if reading_goal < 1:
                    return jsonify({'error': 'Reading goal must be a positive integer'}), 400
            except (ValueError, TypeError):
                return jsonify({'error': 'Reading goal must be a positive integer'}), 400
        profile.readingGoal = reading_goal

    if 'isPublic' in data:
        profile.isPublic = bool(data['isPublic'])

    db.session.commit()

    return jsonify(profile.to_dict())


@profiles_bp.route('/profiles/me', methods=['DELETE'])
@require_auth
def delete_my_profile():
    """Hard delete current user's profile."""
    profile = UserProfile.query.filter_by(userId=g.user['id']).first()

    if not profile:
        return jsonify({'error': 'Profile not found'}), 404

    db.session.delete(profile)
    db.session.commit()

    return jsonify({'message': 'Profile deleted successfully'}), 200
