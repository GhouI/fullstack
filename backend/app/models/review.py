from datetime import datetime, timezone
from sqlalchemy.dialects.postgresql import UUID
import uuid
from app import db


class Review(db.Model):
    """Review model for book reviews."""
    __tablename__ = 'review'

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    bookId = db.Column(
        db.Integer,
        db.ForeignKey('books.id', ondelete='CASCADE'),
        nullable=False
    )
    userId = db.Column(db.Text, nullable=False)
    rating = db.Column(db.SmallInteger, nullable=False)
    reviewText = db.Column(db.Text, nullable=True)
    createdAt = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    updatedAt = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    deletedAt = db.Column(db.DateTime(timezone=True), nullable=True)

    __table_args__ = (
        db.UniqueConstraint('bookId', 'userId', name='uq_review_book_user'),
        db.CheckConstraint('rating >= 1 AND rating <= 5', name='ck_review_rating'),
    )

    # Relationships
    book = db.relationship('Book', backref=db.backref('reviews', lazy='dynamic'))

    def to_dict(self):
        """Serialize review to dictionary."""
        return {
            'id': str(self.id),
            'bookId': self.bookId,
            'userId': self.userId,
            'rating': self.rating,
            'reviewText': self.reviewText,
            'createdAt': self.createdAt.isoformat() if self.createdAt else None,
            'updatedAt': self.updatedAt.isoformat() if self.updatedAt else None,
            'deletedAt': self.deletedAt.isoformat() if self.deletedAt else None
        }

    def __repr__(self):
        return f'<Review {self.id} for Book {self.bookId}>'
