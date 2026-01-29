from functools import wraps
from datetime import datetime, timezone
from flask import request, g, jsonify
from app import db
from sqlalchemy import text


def get_session_token():
    """Extract session token from cookie or Authorization header."""
    # Try cookie first (better-auth uses this name)
    token = request.cookies.get('better-auth.session_token')

    if not token:
        # Try Authorization header
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header[7:]

    if not token:
        return None

    # better-auth cookie format is "<token>.<signature>"
    # We only need the token part for database lookup
    if '.' in token:
        token = token.split('.')[0]

    return token


def validate_session(token):
    """Validate session token against the database."""
    if not token:
        return None

    result = db.session.execute(
        text('''
            SELECT s.id, s."userId", s."expiresAt", u.id as user_id, u.name, u.email
            FROM session s
            JOIN "user" u ON s."userId" = u.id
            WHERE s.token = :token
        '''),
        {'token': token}
    ).fetchone()

    if not result:
        return None

    # Check if session has expired
    expires_at = result.expiresAt
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at < datetime.now(timezone.utc):
        return None

    return {
        'id': result.userId,
        'name': result.name,
        'email': result.email
    }


def require_auth(f):
    """Decorator to require authentication for routes."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        token = get_session_token()

        if not token:
            return jsonify({'error': 'Unauthorized'}), 401

        user = validate_session(token)

        if not user:
            return jsonify({'error': 'Unauthorized'}), 401

        g.user = user
        return f(*args, **kwargs)

    return decorated_function
