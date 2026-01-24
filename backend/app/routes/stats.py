from flask import Blueprint, jsonify
from app import db
from app.auth_middleware import require_auth
from sqlalchemy import text, func
from app.models.book import Book

stats_bp = Blueprint('stats', __name__)


@stats_bp.route('/stats', methods=['GET'])
@require_auth
def get_stats():
    """Get library dashboard statistics."""
    
    # Get from materialized view (fast!)
    view_stats = db.session.execute(
        text('SELECT * FROM "libraryStats"')
    ).fetchone()
    
    # Get genre distribution
    genres = db.session.query(
        Book.genre,
        func.count(Book.id).label('count'),
        func.round(func.avg(Book.rating), 2).label('avg_rating')
    ).group_by(Book.genre).order_by(func.count(Book.id).desc()).limit(10).all()
    
    # Get recent books
    recent = Book.query.order_by(Book.created_at.desc()).limit(5).all()
    
    # Get top rated
    top_rated = Book.query.filter(Book.rating.isnot(None)).order_by(
        Book.rating.desc()
    ).limit(5).all()
    
    return jsonify({
        'overview': {
            'totalBooks': view_stats.totalBooks if view_stats else 0,
            'availableBooks': view_stats.availableBooks if view_stats else 0,
            'avgRating': float(view_stats.avgRating) if view_stats and view_stats.avgRating else None,
            'totalGenres': view_stats.totalGenres if view_stats else 0,
            'totalAuthors': view_stats.totalAuthors if view_stats else 0,
        },
        'byGenre': [
            {
                'genre': g.genre or 'Unknown',
                'count': g.count,
                'avgRating': float(g.avg_rating) if g.avg_rating else None
            }
            for g in genres
        ],
        'recentBooks': [
            {'id': b.id, 'title': b.title, 'author': b.author, 'cover_url': b.cover_url}
            for b in recent
        ],
        'topRated': [
            {'id': b.id, 'title': b.title, 'author': b.author, 'rating': b.rating, 'cover_url': b.cover_url}
            for b in top_rated
        ]
    })


@stats_bp.route('/stats/refresh', methods=['POST'])
@require_auth
def refresh_stats():
    """Refresh the materialized view (call after bulk changes)."""
    db.session.execute(text('REFRESH MATERIALIZED VIEW "libraryStats"'))
    db.session.commit()
    return jsonify({'message': 'Stats refreshed'})
