import { Book, BookFormData } from '../types/book';

const API_BASE_URL = 'http://localhost:3001';

export const booksApi = {
  // Get all books with pagination and filters
  getBooks: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    genre?: string;
    status?: string;
  }): Promise<{ books: Book[]; total: number }> => {
    const searchParams = new URLSearchParams();
    
    if (params?.page) searchParams.append('_page', params.page.toString());
    if (params?.limit) searchParams.append('_limit', params.limit.toString());
    if (params?.search) {
      searchParams.append('q', params.search);
    }
    if (params?.genre && params.genre !== 'All') {
      searchParams.append('genre', params.genre);
    }
    if (params?.status && params.status !== 'All') {
      searchParams.append('status', params.status);
    }

    const response = await fetch(`${API_BASE_URL}/books?${searchParams}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch books');
    }

    const books = await response.json();
    const totalCount = response.headers.get('X-Total-Count');
    
    // If using search or filters without pagination headers, filter client-side
    let filteredBooks = books;
    if (params?.search || params?.genre || params?.status) {
      filteredBooks = books.filter((book: Book) => {
        const matchesSearch = !params.search || 
          book.title.toLowerCase().includes(params.search.toLowerCase()) ||
          book.author.toLowerCase().includes(params.search.toLowerCase());
        
        const matchesGenre = !params.genre || params.genre === 'All' || book.genre === params.genre;
        const matchesStatus = !params.status || params.status === 'All' || book.status === params.status;
        
        return matchesSearch && matchesGenre && matchesStatus;
      });
    }

    return {
      books: filteredBooks,
      total: totalCount ? parseInt(totalCount, 10) : filteredBooks.length
    };
  },

  // Get single book
  getBook: async (id: number): Promise<Book> => {
    const response = await fetch(`${API_BASE_URL}/books/${id}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch book');
    }
    
    return response.json();
  },

  // Create new book
  createBook: async (bookData: BookFormData): Promise<Book> => {
    const response = await fetch(`${API_BASE_URL}/books`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookData),
    });

    if (!response.ok) {
      throw new Error('Failed to create book');
    }

    return response.json();
  },

  // Update book
  updateBook: async (id: number, bookData: BookFormData): Promise<Book> => {
    const response = await fetch(`${API_BASE_URL}/books/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookData),
    });

    if (!response.ok) {
      throw new Error('Failed to update book');
    }

    return response.json();
  },

  // Delete book
  deleteBook: async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/books/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to delete book');
    }
  },

  // Get unique genres
  getGenres: async (): Promise<string[]> => {
    const response = await fetch(`${API_BASE_URL}/books`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch genres');
    }
    
    const books: Book[] = await response.json();
    const genres = [...new Set(books.map(book => book.genre))];
    return genres.sort();
  }
};