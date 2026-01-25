"use client";

import { useEffect, useState, useMemo } from "react";
import { Plus, Pencil, Trash2, Check, X, Loader2, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Badge } from "@/components/ui/badge";
import { libraryService } from "@/lib/services";
import type { Book, CreateBookRequest } from "@/lib/api";

// ============================================================================
// Constants
// ============================================================================

const PAGE_SIZE = 15;

// ============================================================================
// Types
// ============================================================================

interface EditingBook {
  id: number;
  title: string;
  author: string;
  genre: string;
  published_year: string;
}

type SortField = "title" | "author" | "genre" | "published_year" | "rating";
type SortDirection = "asc" | "desc" | null;

// ============================================================================
// Component
// ============================================================================

export function BooksTable() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  
  // Sorting
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  
  // Filtering
  const [search, setSearch] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedAuthors, setSelectedAuthors] = useState<string[]>([]);
  const [authorSearch, setAuthorSearch] = useState("");
  const [authorPage, setAuthorPage] = useState(1);
  const AUTHORS_PER_PAGE = 10;
  
  // Editing state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingBook, setEditingBook] = useState<EditingBook | null>(null);
  
  // New book state
  const [isAdding, setIsAdding] = useState(false);
  const [newBook, setNewBook] = useState<CreateBookRequest>({
    title: "",
    author: "",
    genre: "",
  });

  // ============================================================================
  // Data Fetching
  // ============================================================================

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const data = await libraryService.getBooks();
      setBooks(data);
      setError(null);
    } catch (err) {
      setError("Failed to load books");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // ============================================================================
  // Derived Data: Unique values for filters
  // ============================================================================

  const genres = useMemo(() => {
    const uniqueGenres = new Set(books.map(b => b.genre).filter(Boolean) as string[]);
    return Array.from(uniqueGenres).sort();
  }, [books]);

  const authors = useMemo(() => {
    const uniqueAuthors = new Set(books.map(b => b.author));
    return Array.from(uniqueAuthors).sort();
  }, [books]);

  // ============================================================================
  // Filtering, Sorting, Pagination
  // ============================================================================

  const filteredAndSortedBooks = useMemo(() => {
    let result = [...books];

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(book =>
        book.title.toLowerCase().includes(searchLower) ||
        book.author.toLowerCase().includes(searchLower) ||
        (book.genre?.toLowerCase().includes(searchLower) ?? false)
      );
    }

    // Genre filter (multi-select)
    if (selectedGenres.length > 0) {
      result = result.filter(book => book.genre && selectedGenres.includes(book.genre));
    }

    // Author filter (multi-select)
    if (selectedAuthors.length > 0) {
      result = result.filter(book => selectedAuthors.includes(book.author));
    }

    // Sorting
    if (sortField && sortDirection) {
      result.sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];

        // Handle nulls
        if (aVal == null) return sortDirection === "asc" ? 1 : -1;
        if (bVal == null) return sortDirection === "asc" ? -1 : 1;

        // Compare
        if (typeof aVal === "string" && typeof bVal === "string") {
          return sortDirection === "asc" 
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }

        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
        }

        return 0;
      });
    }

    return result;
  }, [books, search, genreFilter, authorFilter, sortField, sortDirection]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedGenres, selectedAuthors]);

  // Toggle genre selection
  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev =>
      prev.includes(genre)
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };

  // Toggle author selection
  const toggleAuthor = (author: string) => {
    setSelectedAuthors(prev =>
      prev.includes(author)
        ? prev.filter(a => a !== author)
        : [...prev, author]
    );
  };

  // Filtered and paginated authors for dropdown
  const filteredAuthors = useMemo(() => {
    if (!authorSearch) return authors;
    return authors.filter(a => a.toLowerCase().includes(authorSearch.toLowerCase()));
  }, [authors, authorSearch]);

  const totalAuthorPages = Math.ceil(filteredAuthors.length / AUTHORS_PER_PAGE);
  const paginatedAuthors = filteredAuthors.slice(
    (authorPage - 1) * AUTHORS_PER_PAGE,
    authorPage * AUTHORS_PER_PAGE
  );

  // Reset author pagination when search changes
  useEffect(() => {
    setAuthorPage(1);
  }, [authorSearch]);

  const totalPages = Math.ceil(filteredAndSortedBooks.length / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedBooks = filteredAndSortedBooks.slice(startIndex, startIndex + PAGE_SIZE);

  // ============================================================================
  // Aggregation Stats
  // ============================================================================

  const aggregation = useMemo(() => {
    const filtered = filteredAndSortedBooks;
    const totalBooks = filtered.length;
    const uniqueAuthors = new Set(filtered.map(b => b.author)).size;
    const uniqueGenres = new Set(filtered.map(b => b.genre).filter(Boolean)).size;
    
    const booksWithYear = filtered.filter(b => b.published_year);
    const avgYear = booksWithYear.length > 0
      ? Math.round(booksWithYear.reduce((sum, b) => sum + (b.published_year || 0), 0) / booksWithYear.length)
      : null;

    const booksWithRating = filtered.filter(b => b.rating);
    const avgRating = booksWithRating.length > 0
      ? (booksWithRating.reduce((sum, b) => sum + (b.rating || 0), 0) / booksWithRating.length).toFixed(1)
      : null;

    return { totalBooks, uniqueAuthors, uniqueGenres, avgYear, avgRating };
  }, [filteredAndSortedBooks]);

  // ============================================================================
  // Sorting Handler
  // ============================================================================

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Cycle: asc -> desc -> null
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortField(null);
        setSortDirection(null);
      }
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4 ml-1 opacity-50" />;
    if (sortDirection === "asc") return <ArrowUp className="h-4 w-4 ml-1" />;
    return <ArrowDown className="h-4 w-4 ml-1" />;
  };

  // ============================================================================
  // CRUD Operations
  // ============================================================================

  const handleCreate = async () => {
    if (!newBook.title || !newBook.author) return;
    
    try {
      const created = await libraryService.createBook(newBook);
      setBooks([created, ...books]);
      setNewBook({ title: "", author: "", genre: "" });
      setIsAdding(false);
      setCurrentPage(1);
    } catch (err) {
      console.error("Failed to create book:", err);
    }
  };

  const handleEdit = (book: Book) => {
    setEditingId(book.id);
    setEditingBook({
      id: book.id,
      title: book.title,
      author: book.author,
      genre: book.genre || "",
      published_year: book.published_year?.toString() || "",
    });
  };

  const handleSave = async () => {
    if (!editingBook) return;
    
    try {
      const updated = await libraryService.updateBook(editingBook.id, {
        title: editingBook.title,
        author: editingBook.author,
        genre: editingBook.genre || undefined,
        published_year: editingBook.published_year 
          ? parseInt(editingBook.published_year) 
          : undefined,
      });
      
      setBooks(books.map(b => b.id === updated.id ? updated : b));
      setEditingId(null);
      setEditingBook(null);
    } catch (err) {
      console.error("Failed to update book:", err);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditingBook(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this book?")) return;
    
    try {
      await libraryService.deleteBook(id);
      setBooks(books.filter(b => b.id !== id));
    } catch (err) {
      console.error("Failed to delete book:", err);
    }
  };

  // ============================================================================
  // Render
  // ============================================================================

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-destructive">
        {error}
        <Button variant="link" onClick={fetchBooks}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header: Search + Filters + Add */}
      <div className="flex flex-wrap items-center gap-4">
        <Input
          placeholder="Search books..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
        
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-48 justify-start">
              {selectedGenres.length === 0 
                ? "All Genres" 
                : selectedGenres.length === 1
                  ? selectedGenres[0]
                  : `${selectedGenres.length} genres`}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-2" align="start">
            <div className="space-y-2">
              {selectedGenres.length > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-full justify-start text-muted-foreground"
                  onClick={() => setSelectedGenres([])}
                >
                  Clear all
                </Button>
              )}
              {genres.map(genre => (
                <div key={genre} className="flex items-center space-x-2">
                  <Checkbox
                    id={`genre-${genre}`}
                    checked={selectedGenres.includes(genre)}
                    onCheckedChange={() => toggleGenre(genre)}
                  />
                  <label
                    htmlFor={`genre-${genre}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {genre}
                  </label>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-48 justify-start">
              {selectedAuthors.length === 0 
                ? "All Authors" 
                : selectedAuthors.length === 1
                  ? selectedAuthors[0]
                  : `${selectedAuthors.length} authors`}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-2" align="start">
            <div className="space-y-2">
              {/* Search */}
              <Input
                placeholder="Search authors..."
                value={authorSearch}
                onChange={(e) => setAuthorSearch(e.target.value)}
                className="h-8"
              />
              
              {/* Clear button */}
              {selectedAuthors.length > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-full justify-start text-muted-foreground"
                  onClick={() => setSelectedAuthors([])}
                >
                  Clear all ({selectedAuthors.length})
                </Button>
              )}
              
              {/* Authors list */}
              <div className="max-h-48 space-y-1">
                {paginatedAuthors.map(author => (
                  <div key={author} className="flex items-center space-x-2">
                    <Checkbox
                      id={`author-${author}`}
                      checked={selectedAuthors.includes(author)}
                      onCheckedChange={() => toggleAuthor(author)}
                    />
                    <label
                      htmlFor={`author-${author}`}
                      className="text-sm cursor-pointer flex-1 truncate"
                    >
                      {author}
                    </label>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalAuthorPages > 1 && (
                <div className="flex items-center justify-between pt-2 border-t">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAuthorPage(p => Math.max(1, p - 1))}
                    disabled={authorPage === 1}
                  >
                    Prev
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    {authorPage}/{totalAuthorPages}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAuthorPage(p => Math.min(totalAuthorPages, p + 1))}
                    disabled={authorPage === totalAuthorPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>

        <div className="flex-1" />
        
        <Button onClick={() => setIsAdding(true)} disabled={isAdding}>
          <Plus className="h-4 w-4 mr-2" />
          Add Book
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">ID</TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("title")}
              >
                <div className="flex items-center">
                  Title <SortIcon field="title" />
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("author")}
              >
                <div className="flex items-center">
                  Author <SortIcon field="author" />
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("genre")}
              >
                <div className="flex items-center">
                  Genre <SortIcon field="genre" />
                </div>
              </TableHead>
              <TableHead 
                className="w-[80px] cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("published_year")}
              >
                <div className="flex items-center">
                  Year <SortIcon field="published_year" />
                </div>
              </TableHead>
              <TableHead 
                className="w-[80px] cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort("rating")}
              >
                <div className="flex items-center">
                  Rating <SortIcon field="rating" />
                </div>
              </TableHead>
              <TableHead className="w-[100px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* New Book Row */}
            {isAdding && (
              <TableRow className="bg-muted/50">
                <TableCell className="text-muted-foreground">New</TableCell>
                <TableCell>
                  <Input
                    value={newBook.title}
                    onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                    placeholder="Title"
                    className="h-8"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    value={newBook.author}
                    onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                    placeholder="Author"
                    className="h-8"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    value={newBook.genre || ""}
                    onChange={(e) => setNewBook({ ...newBook, genre: e.target.value })}
                    placeholder="Genre"
                    className="h-8"
                  />
                </TableCell>
                <TableCell>-</TableCell>
                <TableCell>-</TableCell>
                <TableCell className="text-right">
                  <Button size="icon" variant="ghost" onClick={handleCreate}>
                    <Check className="h-4 w-4 text-green-600" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => setIsAdding(false)}>
                    <X className="h-4 w-4 text-red-600" />
                  </Button>
                </TableCell>
              </TableRow>
            )}

            {/* Book Rows */}
            {paginatedBooks.map((book) => (
              <TableRow key={book.id}>
                <TableCell className="text-muted-foreground">{book.id}</TableCell>
                
                {/* Title */}
                <TableCell>
                  {editingId === book.id ? (
                    <Input
                      value={editingBook?.title || ""}
                      onChange={(e) => setEditingBook({ ...editingBook!, title: e.target.value })}
                      className="h-8"
                    />
                  ) : (
                    <span className="font-medium">{book.title}</span>
                  )}
                </TableCell>
                
                {/* Author */}
                <TableCell>
                  {editingId === book.id ? (
                    <Input
                      value={editingBook?.author || ""}
                      onChange={(e) => setEditingBook({ ...editingBook!, author: e.target.value })}
                      className="h-8"
                    />
                  ) : (
                    book.author
                  )}
                </TableCell>
                
                {/* Genre */}
                <TableCell>
                  {editingId === book.id ? (
                    <Input
                      value={editingBook?.genre || ""}
                      onChange={(e) => setEditingBook({ ...editingBook!, genre: e.target.value })}
                      className="h-8"
                    />
                  ) : book.genre ? (
                    <Badge variant="secondary">{book.genre}</Badge>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                
                {/* Year */}
                <TableCell>
                  {editingId === book.id ? (
                    <Input
                      value={editingBook?.published_year || ""}
                      onChange={(e) => setEditingBook({ ...editingBook!, published_year: e.target.value })}
                      className="h-8 w-20"
                      type="number"
                    />
                  ) : (
                    book.published_year || "-"
                  )}
                </TableCell>
                
                {/* Rating */}
                <TableCell>
                  {book.rating ? (
                    <span className="text-amber-500">★ {book.rating.toFixed(1)}</span>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                
                {/* Actions */}
                <TableCell className="text-right">
                  {editingId === book.id ? (
                    <>
                      <Button size="icon" variant="ghost" onClick={handleSave}>
                        <Check className="h-4 w-4 text-green-600" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={handleCancel}>
                        <X className="h-4 w-4 text-red-600" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button size="icon" variant="ghost" onClick={() => handleEdit(book)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDelete(book.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}

            {/* Empty State */}
            {paginatedBooks.length === 0 && !isAdding && (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  {search || selectedGenres.length > 0 || selectedAuthors.length > 0 
                    ? "No books match your filters." 
                    : "No books yet. Add one!"}
                </TableCell>
              </TableRow>
            )}
          </TableBody>

          {/* Aggregation Footer */}
          <TableFooter>
            <TableRow className="bg-muted/50">
              <TableCell className="font-medium">Total</TableCell>
              <TableCell className="font-medium">{aggregation.totalBooks} books</TableCell>
              <TableCell>{aggregation.uniqueAuthors} authors</TableCell>
              <TableCell>{aggregation.uniqueGenres} genres</TableCell>
              <TableCell>{aggregation.avgYear ? `~${aggregation.avgYear}` : "-"}</TableCell>
              <TableCell>
                {aggregation.avgRating ? (
                  <span className="text-amber-500">★ {aggregation.avgRating}</span>
                ) : "-"}
              </TableCell>
              <TableCell />
            </TableRow>
          </TableFooter>
        </Table>
      </div>

      {/* Footer with Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredAndSortedBooks.length > 0 ? startIndex + 1 : 0}-{Math.min(startIndex + PAGE_SIZE, filteredAndSortedBooks.length)} of {filteredAndSortedBooks.length} books
        </p>
        
        {totalPages > 1 && (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink
                    onClick={() => setCurrentPage(page)}
                    isActive={currentPage === page}
                    className="cursor-pointer"
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}
              
              <PaginationItem>
                <PaginationNext 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>
    </div>
  );
}

export default BooksTable;
