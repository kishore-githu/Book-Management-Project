import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { booksApi } from '../api/books';
import { Book, BookFormData, BookFilters } from '../types/book';
import toast from 'react-hot-toast';

export const useBooks = (params?: {
  page?: number;
  limit?: number;
  filters?: BookFilters;
}) => {
  return useQuery({
    queryKey: ['books', params],
    queryFn: () => booksApi.getBooks({
      page: params?.page,
      limit: params?.limit,
      search: params?.filters?.search,
      genre: params?.filters?.genre,
      status: params?.filters?.status,
    }),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useBook = (id: number) => {
  return useQuery({
    queryKey: ['book', id],
    queryFn: () => booksApi.getBook(id),
    enabled: !!id,
  });
};

export const useGenres = () => {
  return useQuery({
    queryKey: ['genres'],
    queryFn: booksApi.getGenres,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useCreateBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookData: BookFormData) => booksApi.createBook(bookData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['genres'] });
      toast.success('Book created successfully!');
    },
    onError: () => {
      toast.error('Failed to create book. Please try again.');
    },
  });
};

export const useUpdateBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: BookFormData }) => 
      booksApi.updateBook(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['genres'] });
      toast.success('Book updated successfully!');
    },
    onError: () => {
      toast.error('Failed to update book. Please try again.');
    },
  });
};

export const useDeleteBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => booksApi.deleteBook(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast.success('Book deleted successfully!');
    },
    onError: () => {
      toast.error('Failed to delete book. Please try again.');
    },
  });
};