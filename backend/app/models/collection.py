from datetime import datetime, timezone
from sqlalchemy.dialects.postgresql import UUID
import uuid
from app import db


class Collection(db.Model):
    """Collection model for user bookshelves."""
    __tablename__ = 'collection'

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    userId = db.Column(db.Text, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=True)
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
        db.UniqueConstraint('userId', 'name', name='uq_collection_user_name'),
    )

    def to_dict(self, include_books=False):
        """Serialize collection to dictionary."""
        result = {
            'id': str(self.id),
            'userId': self.userId,
            'name': self.name,
            'description': self.description,
            'createdAt': self.createdAt.isoformat() if self.createdAt else None,
            'updatedAt': self.updatedAt.isoformat() if self.updatedAt else None,
            'deletedAt': self.deletedAt.isoformat() if self.deletedAt else None
        }
        if include_books:
            result['books'] = [cb.to_dict() for cb in self.collection_books]
        return result

    def __repr__(self):
        return f'<Collection {self.name}>'


class CollectionBook(db.Model):
    """Junction table for collection-book many-to-many relationship."""
    __tablename__ = 'collectionBook'

    collectionId = db.Column(
        UUID(as_uuid=True),
        db.ForeignKey('collection.id', ondelete='CASCADE'),
        primary_key=True
    )
    bookId = db.Column(
        db.Integer,
        db.ForeignKey('books.id', ondelete='CASCADE'),
        primary_key=True
    )
    addedAt = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    # Relationships
    collection = db.relationship('Collection', backref=db.backref('collection_books', lazy='dynamic'))
    book = db.relationship('Book', backref=db.backref('collection_books', lazy='dynamic'))

    def to_dict(self):
        """Serialize to dictionary."""
        return {
            'collectionId': str(self.collectionId),
            'bookId': self.bookId,
            'addedAt': self.addedAt.isoformat() if self.addedAt else None,
            'book': self.book.to_dict() if self.book else None
        }
