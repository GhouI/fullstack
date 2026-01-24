"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Check, X, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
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

// ============================================================================
// Component
// ============================================================================

export function BooksTable() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  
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

  // Search
  const [search, setSearch] = useState("");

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
  // CRUD Operations
  // ============================================================================

  const handleCreate = async () => {
    if (!newBook.title || !newBook.author) return;
    
    try {
      const created = await libraryService.createBook(newBook);
      setBooks([created, ...books]);
      setNewBook({ title: "", author: "", genre: "" });
      setIsAdding(false);
      setCurrentPage(1); // Go to first page to see new book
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
  // Filtering & Pagination
  // ============================================================================

  const filteredBooks = books.filter(book => {
    const searchLower = search.toLowerCase();
    return (
      book.title.toLowerCase().includes(searchLower) ||
      book.author.toLowerCase().includes(searchLower) ||
      (book.genre?.toLowerCase().includes(searchLower) ?? false)
    );
  });

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const totalPages = Math.ceil(filteredBooks.length / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedBooks = filteredBooks.slice(startIndex, startIndex + PAGE_SIZE);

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
      {/* Header */}
      <div className="flex items-center justify-between">
        <Input
          placeholder="Search books..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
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
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Genre</TableHead>
              <TableHead className="w-[80px]">Year</TableHead>
              <TableHead className="w-[80px]">Rating</TableHead>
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
                  {search ? "No books match your search." : "No books yet. Add one!"}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer with Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {startIndex + 1}-{Math.min(startIndex + PAGE_SIZE, filteredBooks.length)} of {filteredBooks.length} books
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
