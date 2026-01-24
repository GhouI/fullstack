from datetime import datetime
from app import db


class Book(db.Model):
    """Book model for the library."""
    __tablename__ = 'books'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False, index=True)
    author = db.Column(db.String(255), nullable=False, index=True)
    isbn = db.Column(db.String(13), unique=True, nullable=True)
    published_year = db.Column(db.Integer, nullable=True)
    genre = db.Column(db.String(100), nullable=True, index=True)
    description = db.Column(db.Text, nullable=True)
    cover_url = db.Column(db.String(500), nullable=True)
    rating = db.Column(db.Float, nullable=True)
    ratings_count = db.Column(db.Integer, nullable=True)
    bookshelved_count = db.Column(db.Integer, nullable=True)
    available = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    def to_dict(self):
        """Serialize book to dictionary."""
        return {
            'id': self.id,
            'title': self.title,
            'author': self.author,
            'isbn': self.isbn,
            'published_year': self.published_year,
            'genre': self.genre,
            'description': self.description,
            'cover_url': self.cover_url,
            'rating': self.rating,
            'ratings_count': self.ratings_count,
            'bookshelved_count': self.bookshelved_count,
            'available': self.available,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

    def __repr__(self):
        return f'<Book {self.title} by {self.author}>'
