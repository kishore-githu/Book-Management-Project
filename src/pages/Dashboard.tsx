import React, { useState, useMemo } from 'react';
import { Book, BookFilters } from '../types/book';
import { useBooks, useCreateBook, useUpdateBook, useDeleteBook } from '../hooks/useBooks';
import BookFiltersComponent from '../components/books/BookFilters';
import BookTable from '../components/books/BookTable';
import BookCard from '../components/books/BookCard';
import BookForm from '../components/books/BookForm';
import Modal from '../components/ui/Modal';
import ConfirmationModal from '../components/ui/ConfirmationModal';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import Pagination from '../components/ui/Pagination';

const Dashboard: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<BookFilters>({
    search: '',
    genre: 'All',
    status: 'All',
  });
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [bookToDelete, setBookToDelete] = useState<number | null>(null);

  const itemsPerPage = 10;

  // React Query hooks
  const { data, isLoading, error } = useBooks({
    page: currentPage,
    limit: itemsPerPage,
    filters,
  });

  const createBookMutation = useCreateBook();
  const updateBookMutation = useUpdateBook();
  const deleteBookMutation = useDeleteBook();

  // Filter and paginate data
  const { paginatedBooks, paginationInfo } = useMemo(() => {
    if (!data?.books) return { paginatedBooks: [], paginationInfo: null };

    let filteredBooks = data.books;

    // Apply client-side filtering for better UX
    if (filters.search) {
      filteredBooks = filteredBooks.filter(book =>
        book.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        book.author.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.genre !== 'All') {
      filteredBooks = filteredBooks.filter(book => book.genre === filters.genre);
    }

    if (filters.status !== 'All') {
      filteredBooks = filteredBooks.filter(book => book.status === filters.status);
    }

    const totalItems = filteredBooks.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedBooks = filteredBooks.slice(startIndex, endIndex);

    return {
      paginatedBooks,
      paginationInfo: {
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage,
      },
    };
  }, [data, filters, currentPage, itemsPerPage]);

  // Event handlers
  const handleFiltersChange = (newFilters: BookFilters) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleAddBook = () => {
    setSelectedBook(null);
    setIsFormModalOpen(true);
  };

  const handleEditBook = (book: Book) => {
    setSelectedBook(book);
    setIsFormModalOpen(true);
  };

  const handleDeleteBook = (id: number) => {
    setBookToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedBook) {
        await updateBookMutation.mutateAsync({ id: selectedBook.id, data });
      } else {
        await createBookMutation.mutateAsync(data);
      }
      setIsFormModalOpen(false);
    } catch (error) {
      console.error('Failed to save book:', error);
    }
  };

  const handleDeleteConfirm = async () => {
    if (bookToDelete) {
      try {
        await deleteBookMutation.mutateAsync(bookToDelete);
        setIsDeleteModalOpen(false);
        setBookToDelete(null);
      } catch (error) {
        console.error('Failed to delete book:', error);
      }
    }
  };

  const handleFormCancel = () => {
    setIsFormModalOpen(false);
    setSelectedBook(null);
  };

  const handleDeleteCancel = () => {
    setIsDeleteModalOpen(false);
    setBookToDelete(null);
  };

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load books</h3>
        <p className="text-gray-500 mb-4">Please make sure the API server is running on port 3001</p>
        <p className="text-sm text-gray-400">Run: npm run api</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Book Management Dashboard</h1>
          <p className="text-gray-600">Manage your library collection efficiently</p>
        </div>
      </div>

      {/* Filters */}
      <BookFiltersComponent
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onAddBook={handleAddBook}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* Content */}
      {isLoading ? (
        <LoadingSkeleton rows={10} />
      ) : paginatedBooks.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No books found</h3>
          <p className="text-gray-500 mb-4">
            {filters.search || filters.genre !== 'All' || filters.status !== 'All'
              ? 'Try adjusting your search criteria or filters'
              : 'Get started by adding your first book to the collection'}
          </p>
          <button
            onClick={handleAddBook}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            Add Your First Book
          </button>
        </div>
      ) : (
        <>
          {viewMode === 'table' ? (
            <BookTable
              books={paginatedBooks}
              onEdit={handleEditBook}
              onDelete={handleDeleteBook}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedBooks.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onEdit={handleEditBook}
                  onDelete={handleDeleteBook}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {paginationInfo && paginationInfo.totalPages > 1 && (
            <Pagination
              paginationInfo={paginationInfo}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}

      {/* Book Form Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={handleFormCancel}
        title={selectedBook ? 'Edit Book' : 'Add New Book'}
      >
        <BookForm
          book={selectedBook ?? undefined}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
          isLoading={createBookMutation.isPending || updateBookMutation.isPending}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Delete Book"
        message="Are you sure you want to delete this book? This action cannot be undone."
        confirmText="Delete"
        type="danger"
        isLoading={deleteBookMutation.isPending}
      />
    </div>
  );
};

export default Dashboard;