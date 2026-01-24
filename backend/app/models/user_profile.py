from datetime import datetime, timezone
from sqlalchemy.dialects.postgresql import UUID
import uuid
from app import db


class UserProfile(db.Model):
    """User profile model for extended user information."""
    __tablename__ = 'userProfile'

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    userId = db.Column(db.Text, nullable=False, unique=True)
    bio = db.Column(db.Text, nullable=True)
    location = db.Column(db.String(100), nullable=True)
    website = db.Column(db.String(255), nullable=True)
    favoriteGenre = db.Column(db.String(50), nullable=True)
    readingGoal = db.Column(db.Integer, default=12, nullable=True)
    isPublic = db.Column(db.Boolean, default=True, nullable=True)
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

    def to_dict(self):
        """Serialize user profile to dictionary."""
        return {
            'id': str(self.id),
            'userId': self.userId,
            'bio': self.bio,
            'location': self.location,
            'website': self.website,
            'favoriteGenre': self.favoriteGenre,
            'readingGoal': self.readingGoal,
            'isPublic': self.isPublic,
            'createdAt': self.createdAt.isoformat() if self.createdAt else None,
            'updatedAt': self.updatedAt.isoformat() if self.updatedAt else None
        }

    def __repr__(self):
        return f'<UserProfile {self.userId}>'
