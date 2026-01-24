from datetime import datetime, timezone
from sqlalchemy.dialects.postgresql import UUID
import uuid
from app import db


class UserFavourite(db.Model):
    """User favourite model for tracking favourite books."""
    __tablename__ = 'userfavourites'

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    userId = db.Column(db.Text, nullable=False)
    bookId = db.Column(
        db.Integer,
        db.ForeignKey('books.id', ondelete='CASCADE'),
        nullable=False
    )
    notes = db.Column(db.Text, nullable=True)
    addedAt = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    __table_args__ = (
        db.UniqueConstraint('userId', 'bookId', name='uq_favourite_user_book'),
    )

    # Relationships
    book = db.relationship('Book', backref=db.backref('favourites', lazy='dynamic'))

    def to_dict(self):
        """Serialize user favourite to dictionary."""
        return {
            'id': str(self.id),
            'userId': self.userId,
            'bookId': self.bookId,
            'notes': self.notes,
            'addedAt': self.addedAt.isoformat() if self.addedAt else None,
            'book': self.book.to_dict() if self.book else None
        }

    def __repr__(self):
        return f'<UserFavourite {self.userId} -> Book {self.bookId}>'
