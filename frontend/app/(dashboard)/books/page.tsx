import { BooksTable } from "@/components/books-table";

export default function BooksPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Books</h1>
        <p className="text-muted-foreground">
          Manage your library collection. Add, edit, or remove books.
        </p>
      </div>
      
      <BooksTable />
    </div>
  );
}
