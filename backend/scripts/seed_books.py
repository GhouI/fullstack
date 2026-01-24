"""Seed script to populate database with books from OpenLibrary API."""
import requests
from app import db
from app.models import Book


OPENLIBRARY_SEARCH_URL = "https://openlibrary.org/search.json"
OPENLIBRARY_COVER_URL = "https://covers.openlibrary.org/b/id/{cover_id}-{size}.jpg"

SUBJECTS = ["fiction", "science", "history", "mystery", "biography"]


SEARCH_FIELDS = [
    "key", "title", "author_name", "isbn", "first_publish_year",
    "subject", "first_sentence", "cover_i",
    "ratings_average", "ratings_count",
    "want_to_read_count", "currently_reading_count", "already_read_count"
]


def fetch_books_by_subject(subject, limit=10):
    """Fetch books from OpenLibrary API by subject."""
    params = {
        "subject": subject,
        "limit": limit,
        "fields": ",".join(SEARCH_FIELDS),
    }

    try:
        response = requests.get(OPENLIBRARY_SEARCH_URL, params=params, timeout=30)
        response.raise_for_status()
        data = response.json()
        return data.get("docs", [])
    except requests.RequestException as e:
        print(f"  Error fetching {subject}: {e}")
        return []


def transform_to_book(doc, default_genre):
    """Transform OpenLibrary document to Book model fields."""
    # Get ISBN - take first one and truncate to 13 chars
    isbn = None
    if doc.get("isbn"):
        isbn = str(doc["isbn"][0])[:13]

    # Get description from first_sentence
    description = ""
    if doc.get("first_sentence"):
        first_sentence = doc["first_sentence"]
        if isinstance(first_sentence, list) and first_sentence:
            description = str(first_sentence[0])
        elif isinstance(first_sentence, str):
            description = first_sentence

    # Get genre from subjects or use default
    genre = default_genre.capitalize()
    if doc.get("subject"):
        genre = str(doc["subject"][0])[:100]

    # Get author
    author = "Unknown"
    if doc.get("author_name"):
        author = doc["author_name"][0]

    # Get cover URL from cover_i (cover ID)
    cover_url = None
    if doc.get("cover_i"):
        cover_url = OPENLIBRARY_COVER_URL.format(cover_id=doc["cover_i"], size="M")

    # Get rating data
    rating = doc.get("ratings_average")
    ratings_count = doc.get("ratings_count")

    # Calculate total bookshelved count
    bookshelved_count = sum([
        doc.get("want_to_read_count", 0) or 0,
        doc.get("currently_reading_count", 0) or 0,
        doc.get("already_read_count", 0) or 0,
    ])

    return {
        "title": doc.get("title", "Untitled")[:255],
        "author": author[:255],
        "isbn": isbn,
        "published_year": doc.get("first_publish_year"),
        "genre": genre,
        "description": description,
        "cover_url": cover_url,
        "rating": rating,
        "ratings_count": ratings_count,
        "bookshelved_count": bookshelved_count if bookshelved_count > 0 else None,
        "available": True,
    }


def seed_books():
    """Seed database with 50 books from OpenLibrary."""
    print("Starting book seeding from OpenLibrary...")

    total_inserted = 0
    total_skipped = 0
    seen_isbns = set()

    # Get existing ISBNs from database
    existing_isbns = {book.isbn for book in Book.query.filter(Book.isbn.isnot(None)).all()}
    seen_isbns.update(existing_isbns)

    for subject in SUBJECTS:
        print(f"\nFetching {subject} books...")
        docs = fetch_books_by_subject(subject, limit=10)

        subject_inserted = 0
        for doc in docs:
            book_data = transform_to_book(doc, subject)

            # Skip if ISBN already exists
            if book_data["isbn"] and book_data["isbn"] in seen_isbns:
                total_skipped += 1
                continue

            # Track ISBN to avoid duplicates within this run
            if book_data["isbn"]:
                seen_isbns.add(book_data["isbn"])

            book = Book(**book_data)
            db.session.add(book)
            subject_inserted += 1
            total_inserted += 1

        print(f"  Inserted {subject_inserted} books for {subject}")

    db.session.commit()

    print(f"\n{'='*40}")
    print(f"Seeding complete!")
    print(f"  Total inserted: {total_inserted}")
    print(f"  Skipped (duplicate ISBN): {total_skipped}")
    print(f"  Total books in database: {Book.query.count()}")

    return total_inserted
