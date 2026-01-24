from datetime import datetime, timezone
from sqlalchemy.dialects.postgresql import UUID
import uuid
from app import db


class Author(db.Model):
    """Author model."""
    __tablename__ = 'author'

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = db.Column(db.String(150), nullable=False)
    bio = db.Column(db.Text, nullable=True)
    imageUrl = db.Column(db.Text, nullable=True)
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

    def to_dict(self):
        """Serialize author to dictionary."""
        return {
            'id': str(self.id),
            'name': self.name,
            'bio': self.bio,
            'imageUrl': self.imageUrl,
            'createdAt': self.createdAt.isoformat() if self.createdAt else None,
            'updatedAt': self.updatedAt.isoformat() if self.updatedAt else None,
            'deletedAt': self.deletedAt.isoformat() if self.deletedAt else None
        }

    def __repr__(self):
        return f'<Author {self.name}>'
